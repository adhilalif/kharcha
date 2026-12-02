// Data layer. Two backends with the same shape:
//  - FirebaseStore: real shared data (Auth email/password + Firestore)
//  - DemoStore: local-only sample data, used when no Firebase config is set or ?demo is in the URL
import { firebaseConfig } from "./firebase-config.js?v=8";

const SDK = "https://www.gstatic.com/firebasejs/13.3.0";
// Free Gemini models (no billing needed) used through Firebase AI Logic for screenshot reading.
// Flash-Lite answers in a couple of seconds; Flash is the fallback when Lite is busy or fails.
export const AI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash-lite"];
const LIVE_WINDOW_DAYS = 120; // live-synced history; older months are fetched on demand

export async function createStore() {
  const demo = !firebaseConfig || new URLSearchParams(location.search).has("demo");
  return demo ? new DemoStore() : new FirebaseStore(firebaseConfig);
}

class Emitter {
  constructor() { this.listeners = new Set(); }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(evt) { for (const fn of this.listeners) fn(evt); }
}

/* ------------------------------------------------------------------ */
/* Firebase                                                            */
/* ------------------------------------------------------------------ */
class FirebaseStore extends Emitter {
  constructor(config) {
    super();
    this.mode = "firebase";
    this.config = config;
    this.user = null;          // { uid, email }
    this.authReady = false;
    this.profiles = {};        // uid -> profile
    this.expenses = [];        // live window, newest first
    this.access = "unknown";   // unknown | ok | denied
    this.loaded = false;
    this.unsubs = [];
  }

  async init() {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${SDK}/firebase-app.js`),
      import(`${SDK}/firebase-auth.js`),
      import(`${SDK}/firebase-firestore.js`),
    ]);
    this.A = authMod; this.F = fsMod;
    const app = appMod.initializeApp(this.config);
    this.app = app;
    this.auth = authMod.getAuth(app);
    try {
      this.db = fsMod.initializeFirestore(app, {
        localCache: fsMod.persistentLocalCache({ tabManager: fsMod.persistentSingleTabManager() }),
      });
    } catch {
      this.db = fsMod.getFirestore(app);
    }
    authMod.onAuthStateChanged(this.auth, (u) => {
      this.stopListening();
      this.user = u ? { uid: u.uid, email: u.email } : null;
      this.authReady = true;
      this.profiles = {}; this.expenses = []; this.loaded = false; this.access = "unknown";
      if (u) this.listen();
      this.emit("auth");
    });
  }

  stopListening() { this.unsubs.forEach((f) => f()); this.unsubs = []; }

  listen() {
    const { collection, query, where, orderBy, onSnapshot } = this.F;
    const since = Date.now() - LIVE_WINDOW_DAYS * 864e5;
    let gotUsers = false, gotExp = false;
    const done = () => { if (gotUsers && gotExp && !this.loaded) { this.loaded = true; this.emit("data"); } };
    const denied = (err) => {
      if (err?.code === "permission-denied") { this.access = "denied"; this.emit("auth"); }
      else { console.error(err); this.emit("error"); }
    };
    this.unsubs.push(onSnapshot(collection(this.db, "users"), (snap) => {
      this.access = "ok";
      const p = {};
      snap.forEach((d) => (p[d.id] = { uid: d.id, ...d.data() }));
      this.profiles = p; gotUsers = true; done(); this.emit("data");
    }, denied));
    const q = query(collection(this.db, "expenses"), where("ts", ">=", since), orderBy("ts", "desc"));
    this.unsubs.push(onSnapshot(q, (snap) => {
      this.access = "ok";
      this.expenses = snap.docs.map((d) => ({ id: d.id, ...d.data(), pending: d.metadata.hasPendingWrites }));
      gotExp = true; done(); this.emit("data");
    }, denied));
  }

  liveSince() { return Date.now() - LIVE_WINDOW_DAYS * 864e5; }

  async fetchRange(start, end) {
    const { collection, query, where, orderBy, getDocs } = this.F;
    const q = query(collection(this.db, "expenses"), where("ts", ">=", start), where("ts", "<", end), orderBy("ts", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  // Read spend screenshots with Gemini (via Firebase AI Logic). images: [{data: base64, mimeType}]
  async scan(prompt, images) {
    if (!this.ai) {
      const ai = await import(`${SDK}/firebase-ai.js`);
      const inst = ai.getAI(this.app, { backend: new ai.GoogleAIBackend() });
      this.ai = AI_MODELS.map((model) => ai.getGenerativeModel(inst, { model, generationConfig: { responseMimeType: "application/json", temperature: 0.1 } }, { timeout: 45000 }));
    }
    const parts = [prompt, ...images.map((i) => ({ inlineData: { data: i.data, mimeType: i.mimeType } }))];
    let lastErr;
    for (const m of this.ai) {
      try { const res = await m.generateContent(parts); return res.response.text(); }
      catch (e) {
        lastErr = e; console.warn("scan model failed, trying next", e?.message);
        if (/\[(401|403)|app check|unauthenticated|permission/i.test(String(e?.message))) break; // same answer from every model
      }
    }
    throw lastErr;
  }

  async signIn(email, password) {
    await this.A.signInWithEmailAndPassword(this.auth, email.trim(), password);
  }
  async signUp(name, email, password) {
    const cred = await this.A.createUserWithEmailAndPassword(this.auth, email.trim(), password);
    this.pendingName = name.trim();
    return cred.user.uid;
  }
  async resetPassword(email) { await this.A.sendPasswordResetEmail(this.auth, email.trim()); }
  async signOut() { await this.A.signOut(this.auth); }

  async saveProfile(data) {
    const { doc, setDoc } = this.F;
    await setDoc(doc(this.db, "users", this.user.uid), { ...data, email: this.user.email, updatedAt: Date.now() }, { merge: true });
  }

  async addExpense(e) {
    const { collection, addDoc, serverTimestamp } = this.F;
    // Don't await the server round trip: Firestore applies it locally at once and syncs when online.
    addDoc(collection(this.db, "expenses"), { ...clean(e), uid: this.user.uid, reactions: {}, createdAt: serverTimestamp() }).catch(this.fail);
  }
  async updateExpense(id, e) {
    const { doc, updateDoc } = this.F;
    updateDoc(doc(this.db, "expenses", id), clean(e)).catch(this.fail);
  }
  async deleteExpense(id) {
    const { doc, deleteDoc } = this.F;
    deleteDoc(doc(this.db, "expenses", id)).catch(this.fail);
  }
  async react(id, emoji) {
    const { doc, updateDoc, deleteField } = this.F;
    updateDoc(doc(this.db, "expenses", id), { [`reactions.${this.user.uid}`]: emoji || deleteField() }).catch(this.fail);
  }
  fail = (err) => { console.error(err); this.emit("error"); };
}

function clean(e) {
  const out = {
    amount: Math.round(Number(e.amount) * 100) / 100,
    cat: String(e.cat || "other").slice(0, 20),
    merchant: String(e.merchant || "").slice(0, 30),
    note: String(e.note || "").slice(0, 80),
    ts: Number(e.ts),
    hidden: !!e.hidden,
  };
  // Line items (from the screenshot scanner) — only written when provided, so edits keep them
  if (Array.isArray(e.items)) {
    out.items = e.items.slice(0, 80).map((i) => ({
      n: String(i.n ?? i.name ?? "").slice(0, 60),
      q: String(i.q ?? i.qty ?? "").slice(0, 20),
      p: Math.round((Number(i.p ?? i.price) || 0) * 100) / 100,
      g: String(i.g ?? i.group ?? "other").slice(0, 20),
    })).filter((i) => i.n);
  }
  if (e.source) out.source = String(e.source).slice(0, 10);
  return out;
}

/* ------------------------------------------------------------------ */
/* Demo (local only)                                                   */
/* ------------------------------------------------------------------ */
const DEMO_KEY = "kharcha-demo-v2";

class DemoStore extends Emitter {
  constructor() {
    super();
    this.mode = "demo";
    this.authReady = true;
    this.access = "ok";
    this.loaded = true;
  }
  async init() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(DEMO_KEY)); } catch {}
    if (!s) s = seed();
    this.state = s;
    this.user = s.signedIn ? { uid: "me", email: "you@demo" } : null;
    this.sync();
    setTimeout(() => this.emit("auth"), 0);
  }
  sync() {
    this.profiles = this.state.profiles;
    this.expenses = [...this.state.expenses].sort((a, b) => b.ts - a.ts);
  }
  save() {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(this.state)); } catch {}
    this.sync(); this.emit("data");
  }
  liveSince() { return 0; }
  async fetchRange(start, end) { return this.expenses.filter((e) => e.ts >= start && e.ts < end); }
  async scan() {
    await new Promise((r) => setTimeout(r, 1800));
    const d = new Date(), iso = (t) => { const x = new Date(t); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
    return JSON.stringify({ spends: [
      { date: iso(d), time: "19:42", amount: 486, merchant: "zepto", merchantName: "Zepto", cat: "groceries", note: "Evening top-up", items: [
        { n: "Tomato", q: "500 g", p: 29, g: "vegetables" }, { n: "Coriander", q: "1 bunch", p: 12, g: "vegetables" }, { n: "Banana Robusta", q: "6 pcs", p: 48, g: "fruits" },
        { n: "Amul Taaza Toned Milk", q: "1 L x 2", p: 136, g: "dairy" }, { n: "Farm eggs", q: "12 pcs", p: 96, g: "meat" }, { n: "Vim dishwash gel", q: "500 ml", p: 115, g: "household" }, { n: "Delivery & handling", q: "", p: 50, g: "other" }] },
      { date: iso(d - 864e5), time: "21:10", amount: 642, merchant: "zomato", merchantName: "Zomato", cat: "food", note: "Chicken biryani + raita", items: [] },
      { date: iso(d - 2 * 864e5), time: "08:05", amount: 120, merchant: "", merchantName: "Raju Vegetable Stall", cat: "groceries", note: "UPI payment", items: [] },
    ], problem: "" });
  }
  async signIn() { this.state.signedIn = true; this.user = { uid: "me", email: "you@demo" }; this.save(); this.emit("auth"); }
  async signUp(name) { await this.signIn(); if (name) this.state.profiles.me.name = name; this.save(); return "me"; }
  async resetPassword() {}
  async signOut() { this.state.signedIn = false; this.user = null; this.save(); this.emit("auth"); }
  async saveProfile(d) { Object.assign(this.state.profiles.me, d); this.save(); }
  async addExpense(e) { this.state.expenses.push({ ...clean(e), id: "e" + Date.now() + Math.random().toString(36).slice(2, 6), uid: "me", reactions: {} }); this.save(); }
  async updateExpense(id, e) { const x = this.state.expenses.find((x) => x.id === id); if (x) Object.assign(x, clean(e)); this.save(); }
  async deleteExpense(id) { this.state.expenses = this.state.expenses.filter((x) => x.id !== id); this.save(); }
  async react(id, emoji) {
    const x = this.state.expenses.find((x) => x.id === id); if (!x) return;
    x.reactions = x.reactions || {};
    if (emoji) x.reactions.me = emoji; else delete x.reactions.me;
    this.save();
  }
}

function seed() {
  const profiles = {
    me: { uid: "me", name: "Adhil", emoji: "🦊", color: "#7C4DFF", budget: 25000 },
    f1: { uid: "f1", name: "Arjun", emoji: "🐼", color: "#FF9500", budget: 20000 },
    f2: { uid: "f2", name: "Meera", emoji: "🦄", color: "#FF2D78", budget: 30000 },
  };
  const notes = {
    food: ["Biryani 🔥", "Swiggy dinner", "Lunch w/ team", "Shawarma", "Pizza night"],
    groceries: ["Blinkit run", "Zepto", "Weekly veggies", "DMart"],
    transport: ["Uber to office", "Rapido", "Petrol", "Metro card"],
    shopping: ["Myntra sale 👀", "New sneakers", "Amazon", "Phone case"],
    bills: ["Wi-Fi", "Electricity", "Phone recharge"],
    fun: ["Movie — Mayan 🎬", "Bowling", "Concert tickets", "PS5 game"],
    coffee: ["Third Wave", "Starbucks", "Chai + bun"],
    health: ["Pharmacy", "Gym supplements"],
    travel: ["Goa flights", "Hotel booking"],
    other: ["Gift", "Haircut"],
  };
  const ranges = { food: [150, 900], groceries: [200, 1800], transport: [60, 600], shopping: [500, 4500], bills: [300, 2500], fun: [250, 2200], coffee: [90, 450], health: [150, 1500], travel: [2500, 9000], other: [200, 1500] };
  const weights = { food: 8, groceries: 4, transport: 6, shopping: 2, bills: 1, fun: 2, coffee: 5, health: 1, travel: 0.3, other: 1 };
  const cats = Object.keys(weights);
  const tot = cats.reduce((a, c) => a + weights[c], 0);
  const pick = () => { let r = Math.random() * tot; for (const c of cats) { r -= weights[c]; if (r <= 0) return c; } return "other"; };
  const now = Date.now();
  const expenses = [];
  const R = ["👀", "😱", "🔥", "👏", "🤡"];
  const mers = { food: ["zomato", "swiggy", "zomato", ""], groceries: ["zepto", "blinkit", "instamart", "bigbasket", "dmart"], transport: ["uber", "rapido", "ola", "petrol"], shopping: ["amazon", "flipkart", "myntra", "nykaa", "ajio"], bills: ["jio", "airtel", "electricity"], fun: ["bookmyshow", "district", "netflix", "spotify"], coffee: ["starbucks", "thirdwave", ""], health: ["pharmeasy", "apollo"], travel: ["irctc", "makemytrip", "indigo"], other: [""] };
  const basket = [["Tomato", "500 g", "vegetables", 30], ["Onion", "1 kg", "vegetables", 40], ["Potato", "1 kg", "vegetables", 35], ["Coriander", "1 bunch", "vegetables", 15], ["Banana", "6 pcs", "fruits", 50], ["Apple", "4 pcs", "fruits", 140], ["Amul Taaza Milk", "1 L", "dairy", 68], ["Curd", "400 g", "dairy", 45], ["Paneer", "200 g", "dairy", 90], ["Eggs", "12 pcs", "meat", 90], ["Chicken curry cut", "500 g", "meat", 180], ["Aashirvaad Atta", "5 kg", "staples", 260], ["Toor dal", "1 kg", "staples", 160], ["Brown bread", "1 pack", "bakery", 50], ["Lay's", "2 x 52 g", "snacks", 40], ["Dark chocolate", "1 bar", "snacks", 110], ["Coke Zero", "750 ml", "beverages", 45], ["Surf Excel", "1 kg", "household", 140], ["Dishwash gel", "500 ml", "household", 110], ["Toothpaste", "150 g", "personal", 95]];
  let n = 0;
  for (const uid of ["me", "f1", "f2"]) {
    const intensity = uid === "f2" ? 2.2 : uid === "f1" ? 1.4 : 1.7;
    for (let day = 0; day < 75; day++) {
      const k = Math.random() < 0.15 ? 0 : Math.round(Math.random() * intensity + 0.3);
      for (let i = 0; i < k; i++) {
        const cat = pick();
        const [lo, hi] = ranges[cat];
        const ts = now - day * 864e5 - Math.floor(Math.random() * 10 * 36e5) - (day === 0 ? 0 : 0);
        const reactions = {};
        if (Math.random() < 0.25) for (const r of ["me", "f1", "f2"]) if (r !== uid && Math.random() < 0.6) reactions[r] = R[Math.floor(Math.random() * R.length)];
        const merchant = mers[cat][Math.floor(Math.random() * mers[cat].length)];
        let amount = Math.round((lo + Math.random() * (hi - lo)) / 10) * 10, items;
        if (cat === "groceries" && Math.random() < 0.7) {
          items = [...basket].sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 6)).map(([n, q, g, p]) => ({ n, q, g, p }));
          amount = items.reduce((a, i) => a + i.p, 0);
        }
        expenses.push({ id: "s" + n++, uid, cat, merchant, amount, items, note: items ? "" : notes[cat][Math.floor(Math.random() * notes[cat].length)], ts: Math.min(ts, now - 60000 * (n % 50)), reactions, hidden: Math.random() < 0.04 });
      }
    }
  }
  return { signedIn: false, profiles, expenses };
}
