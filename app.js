import { createStore } from "./store.js";

/* ================================================================== */
/* Constants                                                           */
/* ================================================================== */
const CATS = [
  { id: "food", name: "Food", e: "🍔", c: "#FF9500" },
  { id: "groceries", name: "Groceries", e: "🛒", c: "#34C759" },
  { id: "transport", name: "Transport", e: "🚕", c: "#FFB800" },
  { id: "shopping", name: "Shopping", e: "🛍️", c: "#FF2D78" },
  { id: "bills", name: "Bills", e: "💡", c: "#0A84FF" },
  { id: "fun", name: "Fun", e: "🎬", c: "#AF52DE" },
  { id: "coffee", name: "Coffee", e: "☕", c: "#A2845E" },
  { id: "health", name: "Health", e: "💊", c: "#FF3B30" },
  { id: "travel", name: "Travel", e: "✈️", c: "#30B0C7" },
  { id: "other", name: "Other", e: "✨", c: "#8E8E93" },
];
const CAT = Object.fromEntries(CATS.map((c) => [c.id, c]));
const PRIVATE = { id: "private", name: "Private", e: "🙈", c: "#8E8E93" };
// Apps & brands Indians spend on most. Picking one sets the category.
const MERCHANTS = [
  { id: "zomato", name: "Zomato", e: "🍕", cat: "food" },
  { id: "swiggy", name: "Swiggy", e: "🛵", cat: "food" },
  { id: "zepto", name: "Zepto", e: "⚡", cat: "groceries" },
  { id: "blinkit", name: "Blinkit", e: "🟡", cat: "groceries" },
  { id: "instamart", name: "Instamart", e: "🥬", cat: "groceries" },
  { id: "bigbasket", name: "BigBasket", e: "🧺", cat: "groceries" },
  { id: "dmart", name: "DMart", e: "🏬", cat: "groceries" },
  { id: "amazon", name: "Amazon", e: "📦", cat: "shopping" },
  { id: "flipkart", name: "Flipkart", e: "🛍️", cat: "shopping" },
  { id: "myntra", name: "Myntra", e: "👗", cat: "shopping" },
  { id: "ajio", name: "Ajio", e: "👟", cat: "shopping" },
  { id: "nykaa", name: "Nykaa", e: "💄", cat: "shopping" },
  { id: "meesho", name: "Meesho", e: "🧵", cat: "shopping" },
  { id: "bookmyshow", name: "BookMyShow", e: "🎟️", cat: "fun" },
  { id: "district", name: "District", e: "🎤", cat: "fun" },
  { id: "netflix", name: "Netflix", e: "📺", cat: "fun" },
  { id: "hotstar", name: "JioHotstar", e: "🏏", cat: "fun" },
  { id: "spotify", name: "Spotify", e: "🎧", cat: "fun" },
  { id: "uber", name: "Uber", e: "🚗", cat: "transport" },
  { id: "ola", name: "Ola", e: "🚖", cat: "transport" },
  { id: "rapido", name: "Rapido", e: "🏍️", cat: "transport" },
  { id: "petrol", name: "Fuel", e: "⛽", cat: "transport" },
  { id: "irctc", name: "IRCTC", e: "🚆", cat: "travel" },
  { id: "makemytrip", name: "MakeMyTrip", e: "🧳", cat: "travel" },
  { id: "indigo", name: "IndiGo", e: "✈️", cat: "travel" },
  { id: "starbucks", name: "Starbucks", e: "☕", cat: "coffee" },
  { id: "thirdwave", name: "Third Wave", e: "🫘", cat: "coffee" },
  { id: "pharmeasy", name: "PharmEasy", e: "💊", cat: "health" },
  { id: "apollo", name: "Apollo", e: "🏥", cat: "health" },
  { id: "jio", name: "Jio", e: "📶", cat: "bills" },
  { id: "airtel", name: "Airtel", e: "📡", cat: "bills" },
  { id: "electricity", name: "Electricity", e: "⚡", cat: "bills" },
];
const MER = Object.fromEntries(MERCHANTS.map((m) => [m.id, m]));
// Grocery item groups for basket analytics
const GROUPS = [
  { id: "vegetables", name: "Vegetables", e: "🥦", c: "#34C759" },
  { id: "fruits", name: "Fruits", e: "🍎", c: "#FF3B30" },
  { id: "dairy", name: "Milk & dairy", e: "🥛", c: "#0A84FF" },
  { id: "meat", name: "Meat, fish & eggs", e: "🍗", c: "#FF6B3D" },
  { id: "staples", name: "Staples", e: "🌾", c: "#C7A15A" },
  { id: "bakery", name: "Bread & bakery", e: "🍞", c: "#D4A373" },
  { id: "snacks", name: "Snacks & sweets", e: "🍫", c: "#AF52DE" },
  { id: "beverages", name: "Drinks", e: "🧃", c: "#FF9500" },
  { id: "household", name: "Home & cleaning", e: "🧼", c: "#30B0C7" },
  { id: "personal", name: "Personal care", e: "🧴", c: "#FF2D78" },
  { id: "baby", name: "Baby & pets", e: "🍼", c: "#5E5CE6" },
  { id: "other", name: "Other items", e: "🧺", c: "#8E8E93" },
];
const GRP = Object.fromEntries(GROUPS.map((g) => [g.id, g]));
const REACTS = ["👀", "😱", "🔥", "👏", "🤡"];
const AVATARS = ["🦊", "🐼", "🦄", "🐯", "🦁", "🐸", "🐵", "🐨", "🐙", "🐳", "🐧", "🦉", "🐻", "🐶", "🐱", "🐲", "👽", "🤖"];
const COLORS = ["#7C4DFF", "#FF2D78", "#FF9500", "#34C759", "#0A84FF", "#30B0C7", "#AF52DE"];
const DAY = 864e5;

const ICONS = {
  home: '<path d="M3.5 11 12 4l8.5 7v8.6a1 1 0 0 1-1 1H15v-6h-6v6H4.5a1 1 0 0 1-1-1z"/>',
  squad: '<circle cx="12" cy="8.2" r="3.2"/><path d="M6.2 20c0-3.3 2.6-6 5.8-6s5.8 2.7 5.8 6"/><circle cx="4.9" cy="9.8" r="2.2"/><circle cx="19.1" cy="9.8" r="2.2"/><path d="M1.6 18.4c.3-2.3 1.7-3.9 3.6-4.1M22.4 18.4c-.3-2.3-1.7-3.9-3.6-4.1"/>',
  stats: '<path d="M11 3.6v9.4h9.4A9.4 9.4 0 1 1 11 3.6z"/><path d="M14.2 2.6a8.2 8.2 0 0 1 7.2 7.2h-7.2z"/>',
  me: '<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="10" r="3.2"/><path d="M5.9 18.5c1.4-2.1 3.6-3.3 6.1-3.3s4.7 1.2 6.1 3.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 11v8.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V11"/>',
  trash: '<path d="M4 7h16M9 7V4.8c0-.4.4-.8.8-.8h4.4c.4 0 .8.4.8.8V7M6.5 7l.9 12.2c.1.9.8 1.6 1.7 1.6h5.8c.9 0 1.6-.7 1.7-1.6L17.5 7"/>',
};
const svg = (name, sw = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

/* ================================================================== */
/* Helpers                                                             */
/* ================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#7C4DFF");
const inr0 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = (n) => (Math.abs(n % 1) > 0.001 ? inr2 : inr0).format(n || 0);
const fmtK = (n) => (n >= 1e5 ? "₹" + (n / 1e5).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, "") + "L" : n >= 1e4 ? "₹" + (n / 1e3).toFixed(1).replace(/\.0$/, "") + "k" : inr0.format(n || 0));
const sum = (arr) => arr.reduce((a, e) => a + (Number(e.amount) || 0), 0);
const sod = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const som = (offset = 0) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + offset, 1).getTime(); };
const sow = () => { const d = new Date(sod(Date.now())); const wd = (d.getDay() + 6) % 7; return d.getTime() - wd * DAY; };
const daysIn = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const monthName = (t, long = true) => new Date(t).toLocaleDateString("en-IN", { month: long ? "long" : "short", ...(new Date(t).getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) });
function dayLabel(t) {
  const d = sod(t), today = sod(Date.now());
  if (d === today) return "Today";
  if (d === today - DAY) return "Yesterday";
  const dt = new Date(t);
  return dt.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });
}
function rel(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (sod(t) === sod(Date.now())) return Math.floor(s / 3600) + "h ago";
  if (sod(t) === sod(Date.now()) - DAY) return "Yesterday";
  if (s < 6 * 86400) return new Date(t).toLocaleDateString("en-IN", { weekday: "short" });
  return new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
const timeOf = (t) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const isoDay = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/* ================================================================== */
/* State                                                               */
/* ================================================================== */
const S = {
  tab: "home",
  renderedTab: null,
  squadRange: "month",
  statsWho: null,
  statsOffset: 0,
  picker: null,
  authMode: "signin",
  authErr: "",
  busy: false,
  heroShown: 0,
  cache: {},
  lastCat: localStorage.getItem("kh-lastcat") || "food",
};
let store;
const $app = document.getElementById("app");

/* ================================================================== */
/* Derived data                                                        */
/* ================================================================== */
const me = () => store.user?.uid;
const prof = (uid) => store.profiles[uid] || { uid, name: "Someone", emoji: "🙂", color: "#8E8E93", budget: 20000 };
const nameOf = (uid) => (uid === me() ? "You" : prof(uid).name || "Someone");
const members = () => Object.values(store.profiles).sort((a, b) => (a.uid === me() ? -1 : b.uid === me() ? 1 : (a.name || "").localeCompare(b.name || "")));
const inRange = (list, a, b) => list.filter((e) => e.ts >= a && e.ts < b);
const of = (uid) => store.expenses.filter((e) => e.uid === uid);
const catFor = (e, viewer = me()) => (e.hidden && e.uid !== viewer ? PRIVATE : CAT[e.cat] || CAT.other);
const merFor = (e, viewer = me()) => (e.hidden && e.uid !== viewer ? null : e.merchant ? MER[e.merchant] || { id: e.merchant, name: String(e.merchant), e: "🏷️" } : null);
const budgetOf = (uid) => Math.max(1, Number(prof(uid).budget) || 20000);

function byCat(list, viewer) {
  const m = {};
  for (const e of list) { const c = catFor(e, viewer); (m[c.id] ||= { ...c, total: 0, n: 0 }); m[c.id].total += e.amount; m[c.id].n++; }
  return Object.values(m).sort((a, b) => b.total - a.total);
}
function streak(uid) {
  const days = new Set(of(uid).map((e) => sod(e.ts)));
  let d = sod(Date.now());
  if (!days.has(d)) d -= DAY;
  let n = 0;
  while (days.has(d)) { n++; d -= DAY; }
  return n;
}
function avatar(uid, size = "") {
  const p = prof(uid);
  return `<div class="av ${size}" style="--c:${safeColor(p.color)}">${esc(p.emoji || "🙂")}</div>`;
}

/* ================================================================== */
/* Boot                                                                */
/* ================================================================== */
(async function boot() {
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js").catch(() => {});
  store = await createStore();
  store.on((evt) => {
    if (evt === "error") toast("⚠️", "Couldn't sync — will retry");
    if (evt === "auth") { S.renderedTab = null; S.cache = {}; }
    render();
  });
  await store.init();
  desktopGate();
  render();
  setInterval(() => { if (document.visibilityState === "visible" && $app.dataset.view === "main") render(); }, 60000);
})();

function desktopGate() {
  const desktop = matchMedia("(min-width: 700px) and (pointer: fine)").matches;
  if (!desktop || sessionStorage.getItem("kh-desktop-ok")) return;
  const g = document.createElement("div");
  g.className = "gate";
  g.innerHTML = `<div class="box"><div class="em">📱</div><h2>Kharcha lives on your phone</h2>
    <p>It's built for iPhone. Open this link in Safari on your phone, then tap Share → <b>Add to Home Screen</b>.</p>
    <code>${esc(location.href.split("?")[0])}</code>
    <button class="btn plain" id="gate-ok">Peek on this screen anyway</button></div>`;
  document.body.appendChild(g);
  $("#gate-ok", g).onclick = () => { sessionStorage.setItem("kh-desktop-ok", "1"); g.remove(); };
}

/* ================================================================== */
/* Router                                                              */
/* ================================================================== */
function render() {
  if (!store?.authReady) return;
  if (!store.user) return view("welcome", welcomeHTML);
  if (store.access === "denied") return view("denied", deniedHTML);
  if (!store.loaded) return view("loading", () => `<div class="boot"><img src="icons/logo.png" alt="" width="84" height="84" style="border-radius:20px"/></div>`);
  if (!store.profiles[me()]) return view("onboard", onboardHTML, bindProfileForm);
  renderMain();
}

function view(name, html, after) {
  if ($app.dataset.view === name && name !== "welcome") return;
  if ($app.dataset.view === name && name === "welcome") { const err = $(".err", $app); if (err) err.textContent = S.authErr; setBusy(); return; }
  $app.dataset.view = name;
  $app.innerHTML = html();
  after?.($app);
  setBusy();
}
function setBusy() {
  const b = $("button[type=submit]", $app);
  if (b) b.disabled = S.busy;
}

function renderMain() {
  if ($app.dataset.view !== "main") {
    $app.dataset.view = "main";
    $app.innerHTML = `${store.mode === "demo" ? '<div class="demo-tag">DEMO</div>' : ""}
      <div class="navbar"><span></span></div><div class="screen"></div>
      <nav class="tabbar">
        ${tabBtn("home", "Home")}${tabBtn("squad", "Squad")}
        <button class="fab" data-act="add" aria-label="Add a spend">${svg("plus", 2.6)}</button>
        ${tabBtn("stats", "Insights")}${tabBtn("me", "Me")}
      </nav>`;
    const scr = $(".screen", $app), nav = $(".navbar", $app);
    scr.addEventListener("scroll", () => nav.classList.toggle("solid", scr.scrollTop > 34), { passive: true });
    S.renderedTab = null;
  }
  const scr = $(".screen", $app);
  const changed = S.renderedTab !== S.tab;
  const keep = scr.scrollTop;
  const titles = { home: "Home", squad: "Squad", stats: "Insights", me: "Me" };
  scr.innerHTML = SCREENS[S.tab]();
  $(".navbar span", $app).textContent = titles[S.tab];
  $app.querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t.dataset.act === "tab:" + S.tab));
  if (changed) {
    scr.scrollTop = 0;
    scr.classList.remove("enter"); void scr.offsetWidth; scr.classList.add("enter");
    $(".navbar", $app).classList.remove("solid");
  } else scr.scrollTop = keep;
  S.renderedTab = S.tab;
  const hero = $("[data-count]", scr);
  if (hero) countUp(hero, Number(hero.dataset.count));
}
const tabBtn = (id, label) => `<button class="tab" data-act="tab:${id}"><span class="ico">${svg(id)}</span>${label}</button>`;

function countUp(el, to) {
  const from = S.heroShown;
  S.heroShown = to;
  if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), d = 750;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / d), v = from + (to - from) * (1 - Math.pow(1 - p, 3));
    el.textContent = p < 1 ? inr0.format(Math.round(v)) : fmt(to);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ================================================================== */
/* Welcome / auth                                                      */
/* ================================================================== */
function welcomeHTML() {
  const demo = store.mode === "demo";
  const up = S.authMode === "signup";
  const floaters = [["🍕", 8, 30, 0], ["☕", 76, 18, 1.2], ["🛍️", 82, 62, 2.1], ["🚕", 6, 70, .6], ["🎬", 60, 82, 1.6], ["💸", 30, 8, 2.6]];
  return `<div class="welcome">
    <div class="art" aria-hidden="true">
      <div class="blob" style="width:220px;height:220px;left:-30px;top:20px;background:#6E5BFF"></div>
      <div class="blob" style="width:200px;height:200px;right:-20px;top:70px;background:#FF5C8A"></div>
      <div class="blob" style="width:160px;height:160px;left:40%;top:150px;background:#FFD60A"></div>
      ${floaters.map(([e, x, y, d]) => `<div class="em" style="left:${x}%;top:${y}%;animation-delay:-${d}s">${e}</div>`).join("")}
      <img class="phone" src="icons/logo.png" alt="" />
    </div>
    <h1>Spend smart,<br/>with your <span>squad.</span></h1>
    <p class="lead">Log a spend in two taps, watch your budget, and see who's the thriftiest in the squad. Roast responsibly.</p>
    ${demo ? `<button class="btn primary" data-act="demo-in">Try the demo ✨</button>
      <p class="foot">Demo mode · sample data on this phone only</p>` : `
    <div class="seg" style="margin-bottom:14px">
      <button class="${up ? "" : "on"}" data-act="auth-mode:signin">Sign in</button>
      <button class="${up ? "on" : ""}" data-act="auth-mode:signup">Join the squad</button>
    </div>
    <form id="auth" novalidate autocomplete="on">
      <div class="fields">
        ${up ? `<div class="field"><input type="text" name="name" placeholder="Your first name" autocomplete="given-name" maxlength="24" required /></div>` : ""}
        <div class="field"><input type="email" name="email" placeholder="Email" autocomplete="email" autocapitalize="off" required /></div>
        <div class="field"><input type="password" name="password" placeholder="Password${up ? " (6+ characters)" : ""}" autocomplete="${up ? "new-password" : "current-password"}" required /></div>
      </div>
      <p class="err">${esc(S.authErr)}</p>
      <button class="btn primary" type="submit">${up ? "Create account" : "Sign in"}</button>
    </form>
    ${up ? "" : `<button class="small-link" data-act="forgot">Forgot password?</button>`}
    <p class="foot">Only emails on the squad list can see the data.</p>`}
  </div>`;
}

function deniedHTML() {
  return `<div class="welcome" style="justify-content:center;text-align:center">
    <div style="font-size:80px;animation:bob 3s ease-in-out infinite;display:inline-block">🚪</div>
    <h1 style="font-size:30px">You're not on the list (yet)</h1>
    <p class="lead">Ask whoever set up Kharcha to add <b>${esc(store.user?.email)}</b> to the squad, then sign in again.</p>
    <button class="btn plain" data-act="signout">Sign out</button>
  </div>`;
}

function authError(err) {
  const c = err?.code || "";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "That email and password don't match.";
  if (c.includes("email-already-in-use")) return "That email already has an account — try signing in.";
  if (c.includes("weak-password")) return "Use at least 6 characters for the password.";
  if (c.includes("invalid-email")) return "That email doesn't look right.";
  if (c.includes("too-many-requests")) return "Too many tries. Wait a minute and try again.";
  if (c.includes("network")) return "You seem to be offline.";
  return "Something went wrong. Try again.";
}

document.addEventListener("submit", async (ev) => {
  if (ev.target.id !== "auth") return;
  ev.preventDefault();
  const f = new FormData(ev.target);
  const email = String(f.get("email") || "").trim(), pw = String(f.get("password") || ""), name = String(f.get("name") || "").trim();
  if (S.authMode === "signup" && !name) { S.authErr = "Add your name so the squad knows it's you."; return render(); }
  if (!email || !pw) { S.authErr = "Enter your email and password."; return render(); }
  S.busy = true; S.authErr = ""; render();
  try {
    if (S.authMode === "signup") { S.pendingName = name; await store.signUp(name, email, pw); }
    else await store.signIn(email, pw);
  } catch (e) { S.authErr = authError(e); }
  S.busy = false; render();
});

/* ================================================================== */
/* Onboarding / profile form                                           */
/* ================================================================== */
function profileFormHTML(p) {
  const emoji = p.emoji || pick(AVATARS), color = safeColor(p.color || pick(COLORS));
  return `<div class="profile"><div class="av xl" id="pf-av" style="--c:${color}">${esc(emoji)}</div></div>
    <div class="fields">
      <div class="field"><label for="pf-name" style="width:96px">Name</label><input id="pf-name" type="text" maxlength="24" value="${esc(p.name || "")}" placeholder="First name" /></div>
      <div class="field"><label for="pf-budget" style="width:96px">Budget</label><span class="hint">₹</span><input id="pf-budget" inputmode="numeric" pattern="[0-9]*" value="${esc(p.budget || "")}" placeholder="25000" /><span class="hint">/ month</span></div>
    </div>
    <div class="group-h">Pick your spirit animal</div>
    <div class="emojis" id="pf-emojis">${AVATARS.map((a) => `<button type="button" data-e="${a}" class="${a === emoji ? "on" : ""}">${a}</button>`).join("")}</div>
    <div class="group-h">Your colour</div>
    <div class="swatches" id="pf-colors">${COLORS.map((c) => `<button type="button" aria-label="colour" data-c="${c}" class="${c === color ? "on" : ""}" style="--c:${c}"></button>`).join("")}</div>`;
}
function bindProfileForm(root, onSave) {
  const av = $("#pf-av", root);
  const st = { emoji: av.textContent, color: av.style.getPropertyValue("--c") };
  $("#pf-emojis", root).onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    st.emoji = b.dataset.e; av.textContent = st.emoji;
    root.querySelectorAll("#pf-emojis button").forEach((x) => x.classList.toggle("on", x === b));
    av.animate([{ transform: "scale(.7) rotate(-15deg)" }, { transform: "scale(1.1)" }, { transform: "none" }], { duration: 350 });
  };
  $("#pf-colors", root).onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    st.color = b.dataset.c; av.style.setProperty("--c", st.color);
    root.querySelectorAll("#pf-colors button").forEach((x) => x.classList.toggle("on", x === b));
  };
  const save = async () => {
    const name = $("#pf-name", root).value.trim();
    const budget = Math.round(Number(String($("#pf-budget", root).value).replace(/[^\d]/g, "")));
    if (!name) { $("#pf-name", root).focus(); return toast("✏️", "Add your name"); }
    if (!budget) { $("#pf-budget", root).focus(); return toast("🎯", "Set a monthly budget"); }
    await store.saveProfile({ name, budget, emoji: st.emoji, color: st.color });
    onSave?.();
  };
  const btn = $("#pf-save", root);
  if (btn) btn.onclick = save;
  return save;
}
function onboardHTML() {
  return `<div class="welcome">
    <h1 style="font-size:32px;margin-top:10px">Set up your <span>profile</span></h1>
    <p class="lead" style="margin-bottom:6px">This is how your squad will see you.</p>
    ${profileFormHTML({ name: S.pendingName || "", budget: 20000 })}
    <button class="btn primary" id="pf-save" style="margin-top:22px">Let's go 🚀</button>
  </div>`;
}

/* ================================================================== */
/* Screens                                                             */
/* ================================================================== */
const SCREENS = { home: homeHTML, squad: squadHTML, stats: statsHTML, me: meHTML };

function installCard() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  if (!ios || standalone || localStorage.getItem("kh-install-x")) return "";
  return `<div class="install"><div class="e">📲</div><div class="tx"><b>Put Kharcha on your Home Screen</b>Tap <svg class="share-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS.share}</svg> Share, then “Add to Home Screen”.</div><button data-act="dismiss-install" aria-label="Dismiss">✕</button></div>`;
}

function homeHTML() {
  const uid = me(), p = prof(uid), now = Date.now();
  const mStart = som(0), mEnd = som(1), dim = daysIn(mStart);
  const mine = of(uid);
  const month = inRange(mine, mStart, mEnd);
  const spent = sum(month), budget = budgetOf(uid);
  const pct = Math.min(100, (spent / budget) * 100);
  const dayNo = new Date().getDate(), left = budget - spent, daysLeft = dim - dayNo + 1;
  const perDay = left > 0 ? left / daysLeft : 0;
  const today = inRange(mine, sod(now), sod(now) + DAY);
  // last month same period
  const lmStart = som(-1), lmSame = Math.min(lmStart + dayNo * DAY, som(0));
  const lmSpent = sum(inRange(mine, lmStart, sod(lmSame)));
  const delta = lmSpent > 0 ? Math.round(((spent - lmSpent) / lmSpent) * 100) : null;
  // 7-day spark
  const days = [...Array(7)].map((_, i) => { const d = sod(now) - (6 - i) * DAY; return { d, v: sum(inRange(mine, d, d + DAY)) }; });
  const mx = Math.max(1, ...days.map((x) => x.v));
  const cats = byCat(month, uid);
  const recent = mine.slice(0, 25);
  const hour = new Date().getHours();
  const hi = hour < 5 ? "Up late" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const mood = spent === 0 ? "A clean slate ✨" : left < 0 ? "Over budget 😬" : pct > 85 ? "Careful now 👀" : pct < dayNo / dim * 100 - 10 ? "Crushing it 💪" : "On track 👍";

  return `
    <div class="title-row">
      <div><h1 class="large-title">${hi},<br/>${esc(p.name)}</h1></div>
      <button data-act="tab:me" aria-label="Profile" style="margin-bottom:6px">${avatar(uid, "")}</button>
    </div>
    <p class="subtitle">${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
    ${installCard()}
    <div class="hero">
      <div class="label"><span>Spent in ${monthName(mStart)}</span><span class="chip">${mood}</span></div>
      <div class="big num" data-count="${spent}">${fmt(S.heroShown)}</div>
      <div class="meta">${left >= 0 ? `About <b class="num">${inr0.format(Math.floor(perDay))}</b>/day left for ${daysLeft} day${daysLeft === 1 ? "" : "s"}` : `<b class="num">${fmt(-left)}</b> over your budget`}</div>
      <div class="bar ${left < 0 ? "over" : ""}"><i style="width:${pct}%"></i></div>
      <div class="row"><span class="num">${left >= 0 ? fmt(left) + " left" : "Budget blown 💥"}</span><span class="num">of ${fmt(budget)}</span></div>
      <div class="spark" aria-label="Last 7 days">${days.map((x, i) => `<div class="${i === 6 ? "today" : ""}"><b style="height:${Math.max(6, (x.v / mx) * 100)}%"></b><small>${new Date(x.d).toLocaleDateString("en-IN", { weekday: "narrow" })}</small></div>`).join("")}</div>
    </div>
    <div class="tiles">
      <div class="tile"><div class="k">☀️ Today</div><div class="v num">${fmt(sum(today))}</div><div class="s">${today.length ? today.length + " spend" + (today.length > 1 ? "s" : "") : "Nothing yet"}</div></div>
      <div class="tile"><div class="k">📆 vs ${monthName(lmStart, false)}</div>${delta === null ? `<div class="v">—</div><div class="s">No data to compare</div>` : `<div class="v num ${delta > 0 ? "up" : "down"}">${delta > 0 ? "↑" : "↓"} ${Math.abs(delta)}%</div><div class="s">Same days last month</div>`}</div>
    </div>
    ${cats.length ? `<div class="section-h"><h3>Where it went</h3><button class="link" data-act="tab:stats">Insights</button></div>
    <div class="hscroll">${cats.map((c) => `<div class="catcard" style="--c:${c.c}"><div class="e">${c.e}</div><div class="n">${c.name}</div><div class="a num">${fmtK(c.total)}</div><div class="p"><i style="width:${(c.total / spent) * 100}%"></i></div></div>`).join("")}</div>` : ""}
    <div class="section-h"><h3>Recent</h3>${mine.length > 25 ? `<button class="link" data-act="see-all">See all</button>` : ""}</div>
    ${recent.length ? groupedList(recent, true) : `<div class="card"><div class="empty"><div class="art">🧾</div><h4>No spends yet</h4><p>Tap the <b>+</b> button to log your first one. It takes two taps.</p></div></div>`}
  `;
}

function groupedList(list, editable) {
  const groups = [];
  for (const e of list) {
    const k = sod(e.ts);
    if (!groups.length || groups[groups.length - 1].k !== k) groups.push({ k, items: [] });
    groups[groups.length - 1].items.push(e);
  }
  return groups.map((g) => `<div class="group-h"><span>${dayLabel(g.k)}</span><span class="num">${fmt(sum(g.items))}</span></div>
    <div class="list">${g.items.map((e) => itemHTML(e, editable)).join("")}</div>`).join("");
}
function itemHTML(e, editable) {
  const c = catFor(e), m = merFor(e);
  const nItems = Array.isArray(e.items) ? e.items.length : 0;
  const rx = Object.values(e.reactions || {}).filter((r) => REACTS.includes(r));
  return `<button class="item" ${editable ? `data-act="edit:${esc(e.id)}"` : ""}>
    <div class="ic" style="--c:${c.c}">${c.e}</div>
    <div class="tx"><div class="t1">${esc(e.note) || (m ? esc(m.name) : c.name)}</div><div class="t2">${m ? `${m.e} ${esc(m.name)} · ` : ""}${c.name} · ${timeOf(e.ts)}${nItems ? ` · ${nItems} item${nItems > 1 ? "s" : ""}` : ""}${e.hidden ? " · 🙈" : ""}${rx.length ? " · " + rx.join("") : ""}</div></div>
    <div style="text-align:right"><div class="amt num">${fmt(e.amount)}</div>${e.pending ? '<div class="pend">syncing…</div>' : ""}</div>
  </button>`;
}

/* ---------------------------- Squad ---------------------------- */
function squadHTML() {
  const ms = members();
  const week = S.squadRange === "week";
  const a = week ? sow() : som(0), b = week ? a + 7 * DAY : som(1);
  const dim = daysIn(som(0));
  const rows = ms.map((p) => {
    const list = inRange(of(p.uid), a, b);
    const spent = sum(list);
    const budget = week ? (budgetOf(p.uid) * 7) / dim : budgetOf(p.uid);
    const top = byCat(list, me())[0];
    const big = [...list].sort((x, y) => y.amount - x.amount)[0];
    return { p, spent, pct: Math.round((spent / budget) * 100), top, big, n: list.length, streak: streak(p.uid) };
  });
  const ranked = [...rows].sort((x, y) => x.pct - y.pct || x.spent - y.spent);
  const order = ranked.length >= 3 ? [ranked[1], ranked[0], ranked[2]] : ranked;
  const medals = ["🥇", "🥈", "🥉"];
  const feed = store.expenses.slice(0, 40);

  return `
    <h1 class="large-title">Squad</h1>
    <p class="subtitle">Who's the thriftiest this ${week ? "week" : "month"}? Lowest share of budget wins.</p>
    <div class="seg"><button class="${week ? "" : "on"}" data-act="range:month">This month</button><button class="${week ? "on" : ""}" data-act="range:week">This week</button></div>
    ${ms.length > 1 ? `<div class="podium" style="margin-top:28px;${order.length < 3 ? `grid-template-columns:repeat(${order.length},1fr)` : ""}">
      ${order.map((r) => { const rank = ranked.indexOf(r); return `<button class="pod ${rank === 0 ? "first" : ""}" data-act="mate:${esc(r.p.uid)}" style="${rank === 0 ? "" : "margin-bottom:0"}">
        <div class="medal">${medals[rank] || ""}</div>${avatar(r.p.uid, rank === 0 ? "lg" : "")}
        <div class="nm">${esc(nameOf(r.p.uid))}</div><div class="vv num">${fmtK(r.spent)}</div><div class="pp">${r.pct}% of budget</div></button>`; }).join("")}
    </div>` : `<div class="card" style="margin-top:16px"><div class="empty"><div class="art">👯</div><h4>It's quiet in here</h4><p>Share the app link with your friends. Once they join, you'll all show up here.</p></div></div>`}
    <div class="section-h"><h3>Everyone</h3></div>
    <div class="list">
      ${ranked.map((r) => {
        const col = safeColor(r.p.color), C = 2 * Math.PI * 22, f = Math.min(1, r.pct / 100);
        const status = r.pct > 100 ? `<span class="badge bad">Over budget 😬</span>` : r.pct > 85 ? `<span class="badge hot">Close to the limit</span>` : `<span class="badge good">On track ✓</span>`;
        return `<button class="mate" data-act="mate:${esc(r.p.uid)}">
          ${avatar(r.p.uid)}
          <div class="tx"><div class="t1">${esc(nameOf(r.p.uid))}</div>
            <div class="t2"><span class="num">${fmt(r.spent)}</span> · ${r.n} spend${r.n === 1 ? "" : "s"}</div>
            <div class="badges">${status}${r.top ? `<span class="badge">${r.top.e} ${r.top.name} lover</span>` : ""}${r.streak > 1 ? `<span class="badge hot">🔥 ${r.streak}-day streak</span>` : ""}${r.big && r.big.amount >= 2000 ? `<span class="badge">Biggest ${fmtK(r.big.amount)} ${catFor(r.big).e}</span>` : ""}</div>
          </div>
          <div class="ring"><svg viewBox="0 0 54 54" width="54" height="54"><circle cx="27" cy="27" r="22" fill="none" stroke="var(--fill)" stroke-width="6"/><circle cx="27" cy="27" r="22" fill="none" stroke="${r.pct > 100 ? "var(--red)" : col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C * f} ${C}"/></svg><span>${r.pct}%</span></div>
        </button>`; }).join("")}
    </div>
    <div class="section-h"><h3>The feed</h3></div>
    ${feed.length ? `<div class="card feed">${feed.map(postHTML).join("")}</div>` : `<div class="card"><div class="empty"><div class="art">📭</div><h4>Nothing here yet</h4><p>Spends from the whole squad will show up here.</p></div></div>`}
  `;
}

function basketLine(items) {
  const g = {};
  for (const i of items) { const k = GRP[i.g] ? i.g : "other"; g[k] = (g[k] || 0) + 1; }
  return Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${GRP[k].e} ${n}`).join(" · ");
}
function postHTML(e) {
  const c = catFor(e), mine = e.uid === me();
  const rx = e.reactions || {};
  const counts = {};
  for (const r of Object.values(rx)) counts[r] = (counts[r] || 0) + 1;
  const myR = rx[me()];
  const chips = Object.entries(counts).filter(([emo]) => REACTS.includes(emo)).map(([emo, n]) => `<button class="rx ${myR === emo ? "mine" : ""}" ${mine ? "" : `data-act="react:${esc(e.id)}:${emo}"`}>${emo}${n > 1 ? `<small>${n}</small>` : ""}</button>`).join("");
  const m = merFor(e);
  const verb = c.id === "private" ? `spent <b class="num">${fmt(e.amount)}</b> on something 🙈 secret` : m ? `spent <b class="num">${fmt(e.amount)}</b> on ${m.e} ${esc(m.name)}` : c.id === "private" ? `spent <b class="num">${fmt(e.amount)}</b> on something 🙈 secret` : `spent <b class="num">${fmt(e.amount)}</b> on ${c.e} ${c.name.toLowerCase()}`;
  return `<div class="post">
    ${avatar(e.uid, "sm")}
    <div class="tx">
      <div class="who"><b>${esc(nameOf(e.uid))}</b> ${verb}</div>
      ${e.note && c.id !== "private" ? `<div class="note">“${esc(e.note)}”</div>` : ""}
      ${Array.isArray(e.items) && e.items.length && c.id !== "private" ? `<div class="note">${basketLine(e.items)} · ${e.items.length} item${e.items.length > 1 ? "s" : ""}</div>` : ""}
      <div class="when">${rel(e.ts)}</div>
      ${chips || !mine ? `<div class="reacts">${chips}${mine ? "" : `<button class="rx add" data-act="picker:${esc(e.id)}" aria-label="React">${S.picker === e.id ? "✕" : "＋😀"}</button>`}</div>` : ""}
      ${S.picker === e.id ? `<div class="picker">${REACTS.map((r) => `<button data-act="react:${esc(e.id)}:${r}">${r}</button>`).join("")}</div>` : ""}
    </div>
  </div>`;
}

/* ---------------------------- Insights ---------------------------- */
function statsHTML() {
  const ms = members();
  const who = S.statsWho && store.profiles[S.statsWho] ? S.statsWho : me();
  const off = S.statsOffset;
  const a = som(off), b = som(off + 1), dim = daysIn(a);
  const pa = som(off - 1);
  const needFetch = a < store.liveSince() || pa < store.liveSince();
  let list, prev;
  if (needFetch) {
    const key = `${pa}`;
    const got = S.cache[key];
    if (!got) { S.cache[key] = "loading"; store.fetchRange(pa, b).then((r) => { S.cache[key] = r; render(); }).catch(() => { delete S.cache[key]; toast("⚠️", "Couldn't load that month"); }); }
    if (!Array.isArray(got)) return statsShell(ms, who, a, `<div class="card"><div class="empty"><div class="art">⏳</div><h4>Fetching ${monthName(a)}…</h4></div></div>`);
    list = inRange(got.filter((e) => e.uid === who), a, b);
    prev = inRange(got.filter((e) => e.uid === who), pa, a);
  } else {
    list = inRange(of(who), a, b);
    prev = inRange(of(who), pa, a);
  }
  const isCur = off === 0, elapsed = isCur ? new Date().getDate() : dim;
  // compare like with like: in the current month, only the same days of last month
  const prevCmp = isCur ? prev.filter((e) => new Date(e.ts).getDate() <= elapsed) : prev;
  const total = sum(list), ptotal = sum(prevCmp);
  const cmpLabel = isCur ? `${monthName(pa, false)} 1–${elapsed}` : monthName(pa, false);
  const avg = total / elapsed;
  const delta = ptotal ? Math.round(((total - ptotal) / ptotal) * 100) : null;
  if (!list.length) return statsShell(ms, who, a, `<div class="card"><div class="empty"><div class="art">🌵</div><h4>No spends in ${monthName(a)}</h4><p>${who === me() ? "Either you were very good, or you forgot to log 😉" : esc(nameOf(who)) + " hasn't logged anything this month."}</p></div></div>`);

  const cats = byCat(list, me());
  // donut
  const R = 60, C = 2 * Math.PI * R;
  let acc = 0;
  const segs = cats.map((c) => { const len = (c.total / total) * C; const gap = cats.length > 1 ? Math.min(2, len / 3) : 0; const s = `<circle cx="75" cy="75" r="${R}" fill="none" stroke="${c.c}" stroke-width="22" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-acc}" />`; acc += len; return s; }).join("");
  // daily bars
  const byDay = Array(dim).fill(0);
  for (const e of list) byDay[new Date(e.ts).getDate() - 1] += e.amount;
  const mx = Math.max(1, ...byDay);
  const todayIdx = isCur ? new Date().getDate() - 1 : -1;
  const biggest = [...list].sort((x, y) => y.amount - x.amount)[0];
  const busiest = byDay.indexOf(Math.max(...byDay));
  const wkend = list.filter((e) => [0, 6].includes(new Date(e.ts).getDay()));
  const wkendShare = Math.round((sum(wkend) / total) * 100);
  const freq = [...cats].sort((x, y) => y.n - x.n)[0];
  // by app / brand
  const merMap = {};
  for (const e of list) { const m = merFor(e); if (!m) continue; (merMap[m.id] ||= { ...m, total: 0, n: 0, c: (CAT[MER[m.id]?.cat] || catFor(e)).c }); merMap[m.id].total += e.amount; merMap[m.id].n++; }
  const mers = Object.values(merMap).sort((x, y) => y.total - x.total);
  const merMax = Math.max(1, ...mers.map((m) => m.total));
  // grocery basket (line items from scanned orders)
  const grp = {}, itemAgg = {};
  for (const e of list) {
    if (!Array.isArray(e.items) || (e.hidden && e.uid !== me())) continue;
    for (const it of e.items) {
      const g = GRP[it.g] || GRP.other;
      (grp[g.id] ||= { ...g, total: 0, n: 0 }); grp[g.id].total += Number(it.p) || 0; grp[g.id].n++;
      const k = String(it.n).toLowerCase().trim();
      (itemAgg[k] ||= { n: it.n, g, times: 0, total: 0 }); itemAgg[k].times++; itemAgg[k].total += Number(it.p) || 0;
    }
  }
  const groups = Object.values(grp).sort((x, y) => y.total - x.total);
  const grpTotal = groups.reduce((a, g) => a + g.total, 0);
  const grpMax = Math.max(1, ...groups.map((g) => g.total));
  const topItems = Object.values(itemAgg).sort((x, y) => y.times - x.times || y.total - x.total).slice(0, 6);

  return statsShell(ms, who, a, `
    <div class="card pad">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div><div style="color:var(--sub);font-size:13px;font-weight:600">TOTAL</div><div class="num" style="font-size:34px;font-weight:800;margin-top:2px">${fmt(total)}</div>
        <div style="color:var(--sub);font-size:14px;margin-top:2px">${list.length} spends · <span class="num">${inr0.format(Math.round(avg))}</span>/day</div></div>
        ${delta === null ? "" : `<div class="badge ${delta > 0 ? "bad" : "good"}" style="font-size:13px;padding:5px 10px">${delta > 0 ? "↑" : "↓"} ${Math.abs(delta)}% vs ${cmpLabel}</div>`}
      </div>
      ${`<div class="hbar" style="margin-top:14px"><div class="r"><span style="font-size:20px">🎯</span><div class="track"><i style="width:${Math.min(100, (total / budgetOf(who)) * 100)}%;background:${total > budgetOf(who) ? "var(--red)" : safeColor(prof(who).color)}"></i></div><span class="val num">${Math.round((total / budgetOf(who)) * 100)}%</span></div></div>
      <div style="color:var(--sub);font-size:12px;margin-top:6px">of the ${fmt(budgetOf(who))} monthly budget</div>`}
    </div>
    <div class="section-h"><h3>By category</h3></div>
    <div class="card pad"><div class="donut-wrap">
      <div class="donut"><svg viewBox="0 0 150 150" width="150" height="150" style="transform:rotate(-90deg)"><circle cx="75" cy="75" r="${R}" fill="none" stroke="var(--fill)" stroke-width="22"/>${segs}</svg>
        <div class="mid"><div><b>${cats[0].e}</b><small>${Math.round((cats[0].total / total) * 100)}% ${cats[0].name}</small></div></div></div>
      <div class="legend">${cats.slice(0, 6).map((c) => `<div><i style="background:${c.c}"></i><span>${c.e} ${c.name}</span><b class="num">${fmtK(c.total)}</b></div>`).join("")}${cats.length > 6 ? `<div><i style="background:var(--fill2)"></i><span>+${cats.length - 6} more</span><b class="num">${fmtK(sum(cats.slice(6).map((c) => ({ amount: c.total }))))}</b></div>` : ""}</div>
    </div></div>
    ${mers.length ? `<div class="section-h"><h3>By app</h3><span style="color:var(--sub);font-size:13px">${mers.length} app${mers.length > 1 ? "s" : ""}</span></div>
    <div class="card pad"><div class="hbar">${mers.slice(0, 8).map((m) => `<div class="r"><span style="font-size:20px;text-align:center">${m.e}</span>
      <div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><b style="font-weight:600">${esc(m.name)}</b><span style="color:var(--sub)">${m.n}×</span></div><div class="track"><i style="width:${(m.total / merMax) * 100}%;background:${m.c}"></i></div></div>
      <span class="val num">${fmtK(m.total)}</span></div>`).join("")}</div></div>` : ""}
    ${groups.length ? `<div class="section-h"><h3>Grocery basket</h3><span style="color:var(--sub);font-size:13px" class="num">${fmtK(grpTotal)} itemised</span></div>
    <div class="card pad"><div class="hbar">${groups.map((g) => `<div class="r"><span style="font-size:20px;text-align:center">${g.e}</span>
      <div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><b style="font-weight:600">${g.name}</b><span style="color:var(--sub)">${Math.round((g.total / grpTotal) * 100)}%</span></div><div class="track"><i style="width:${(g.total / grpMax) * 100}%;background:${g.c}"></i></div></div>
      <span class="val num">${fmtK(Math.round(g.total))}</span></div>`).join("")}</div>
      ${topItems.length ? `<div class="group-h" style="margin:18px 0 8px">Bought most often</div>
      <div class="chips-wrap">${topItems.map((i) => `<span class="ichip"><span>${i.g.e}</span>${esc(i.n)}<small>${i.times}×</small></span>`).join("")}</div>` : ""}
    </div>` : ""}
    <div class="section-h"><h3>Day by day</h3></div>
    <div class="card pad">
      <div class="bars">${byDay.map((v, i) => `<div class="${v === 0 ? "zero" : ""} ${i === todayIdx ? "today" : ""}" style="height:${(v / mx) * 100}%"></div>`).join("")}
        <div class="avg" style="bottom:${(avg / mx) * 100}%"><span class="num">avg ${fmtK(Math.round(avg))}</span></div></div>
      <div class="axis"><span>1</span><span>${Math.round(dim / 3)}</span><span>${Math.round((2 * dim) / 3)}</span><span>${dim}</span></div>
    </div>
    <div class="section-h"><h3>Highlights</h3></div>
    <div class="tiles" style="margin-top:0">
      <div class="tile"><div class="k">💥 Biggest</div><div class="v num">${fmtK(biggest.amount)}</div><div class="s">${catFor(biggest).e} ${esc(catFor(biggest).id === "private" ? "Private" : biggest.note || catFor(biggest).name)}</div></div>
      <div class="tile"><div class="k">📅 Busiest day</div><div class="v num">${fmtK(byDay[busiest])}</div><div class="s">${new Date(a + busiest * DAY + 12 * 36e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</div></div>
      <div class="tile"><div class="k">🔁 Most often</div><div class="v">${freq.e} ${freq.name}</div><div class="s">${freq.n} times</div></div>
      <div class="tile"><div class="k">🎉 Weekends</div><div class="v num">${wkendShare}%</div><div class="s">of spending on Sat–Sun</div></div>
    </div>
  `);
}
function statsShell(ms, who, a, body) {
  const canNext = S.statsOffset < 0, canPrev = S.statsOffset > -24;
  return `<h1 class="large-title">Insights</h1>
    <p class="subtitle">${who === me() ? "Your spending, decoded." : `Peeking at ${esc(prof(who).name)}'s month 👀`}</p>
    ${ms.length > 1 ? `<div class="seg" style="margin-bottom:16px">${ms.map((p) => `<button class="${p.uid === who ? "on" : ""}" data-act="who:${esc(p.uid)}"><span>${esc(p.emoji || "🙂")}</span>${esc(nameOf(p.uid))}</button>`).join("")}</div>` : ""}
    <div class="month-nav"><button data-act="month:-1" ${canPrev ? "" : "disabled"} aria-label="Previous month">‹</button><b>${monthName(a)}</b><button data-act="month:1" ${canNext ? "" : "disabled"} aria-label="Next month">›</button></div>
    ${body}`;
}

/* ---------------------------- Me ---------------------------- */
function meHTML() {
  const uid = me(), p = prof(uid);
  const all = of(uid);
  const lifetime = sum(all);
  return `
    <h1 class="large-title">Me</h1>
    <div class="card profile" style="margin-top:14px">
      ${avatar(uid, "xl")}
      <h2>${esc(p.name)}</h2>
      <p>${esc(store.user.email)}</p>
      <div class="tiles" style="margin-top:16px;text-align:left">
        <div class="tile" style="background:var(--bg);box-shadow:none"><div class="k">🔥 Streak</div><div class="v">${streak(uid)} day${streak(uid) === 1 ? "" : "s"}</div><div class="s">logging in a row</div></div>
        <div class="tile" style="background:var(--bg);box-shadow:none"><div class="k">🧾 Logged</div><div class="v num">${fmtK(lifetime)}</div><div class="s">recent history</div></div>
      </div>
    </div>
    <div class="list" style="margin-top:20px">
      <button class="setrow" data-act="profile"><span class="ic" style="background:#7C4DFF">🎨</span><span class="t">Edit profile</span><span class="chev">›</span></button>
      <button class="setrow" data-act="profile"><span class="ic" style="background:#34C759">🎯</span><span class="t">Monthly budget</span><span class="v num">${fmt(budgetOf(uid))}</span><span class="chev">›</span></button>
    </div>
    <div class="list" style="margin-top:20px">
      <button class="setrow" data-act="scan"><span class="ic" style="background:linear-gradient(135deg,#6E5BFF,#FF5C8A)">✨</span><span class="t">Scan a screenshot</span><span class="chev">›</span></button>
      <button class="setrow" data-act="export"><span class="ic" style="background:#0A84FF">📤</span><span class="t">Export my spends (CSV)</span><span class="chev">›</span></button>
      <button class="setrow" data-act="install-help"><span class="ic" style="background:#FF9500">📲</span><span class="t">Add to Home Screen</span><span class="chev">›</span></button>
      <button class="setrow" data-act="invite"><span class="ic" style="background:#FF2D78">💌</span><span class="t">Invite a friend</span><span class="chev">›</span></button>
    </div>
    <div class="list" style="margin-top:20px">
      ${store.mode === "demo" ? `<button class="setrow" data-act="demo-reset"><span class="ic" style="background:#8E8E93">🔄</span><span class="t">Reset demo data</span></button>` : ""}
      <button class="setrow red" data-act="signout"><span class="ic" style="background:#FF3B30">👋</span><span class="t">Sign out</span></button>
    </div>
    <p class="foot" style="margin-top:26px">Kharcha · made for the squad 💜</p>`;
}

/* ================================================================== */
/* Sheets                                                              */
/* ================================================================== */
let sheetToken = 0;
function openSheet(inner, onMount) {
  const root = $("#sheet-root");
  const token = ++sheetToken;
  root.innerHTML = `<div class="dim"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${inner}</div>`;
  const dim = $(".dim", root), sh = $(".sheet", root);
  requestAnimationFrame(() => requestAnimationFrame(() => { dim.classList.add("show"); sh.classList.add("show"); }));
  dim.onclick = closeSheet;
  // drag the grabber / header down to dismiss
  let y0 = null, dy = 0;
  const start = (e) => { if (!e.target.closest(".grab, .sh-head") || e.target.closest("button")) return; y0 = e.touches[0].clientY; sh.style.transition = "none"; };
  const move = (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; };
  const end = () => { if (y0 === null) return; sh.style.transition = ""; sh.style.transform = ""; if (dy > 90) closeSheet(); y0 = null; dy = 0; };
  sh.addEventListener("touchstart", start, { passive: true });
  sh.addEventListener("touchmove", move, { passive: true });
  sh.addEventListener("touchend", end);
  onMount?.(sh, token);
  return sh;
}
function closeSheet() {
  const root = $("#sheet-root");
  const dim = $(".dim", root), sh = $(".sheet", root);
  if (!sh) return;
  const token = sheetToken;
  document.activeElement?.blur?.();
  dim.classList.remove("show"); sh.classList.remove("show");
  setTimeout(() => { if (token === sheetToken) root.innerHTML = ""; }, 380);
}
const head = (title, left = "Cancel", right = "") => `<div class="sh-head"><button data-sheet="cancel">${left}</button><h2>${title}</h2><button class="r" data-sheet="ok">${right}</button></div>`;

/* ---------------------------- Add / edit ---------------------------- */
function openAdd(existing) {
  const st = {
    amt: existing ? String(existing.amount) : "",
    cat: existing?.cat || S.lastCat,
    merchant: existing?.merchant || "",
    note: existing?.note || "",
    day: existing ? sod(existing.ts) : sod(Date.now()),
    hidden: !!existing?.hidden,
  };
  const today = sod(Date.now());
  const recentM = [...new Set(of(me()).map((x) => x.merchant).filter((x) => MER[x]))].slice(0, 8);
  const mOrder = [...recentM, ...MERCHANTS.map((m) => m.id).filter((id) => !recentM.includes(id))];
  const inner = `${head(existing ? "Edit spend" : "New spend", "Cancel", existing ? "" : "✨ Scan")}
    <div class="sh-body">
      <div class="amount"><div class="v num" id="ad-amt"></div></div>
      <div class="hscroll mchips" id="ad-mer">${mOrder.map((id) => { const m = MER[id]; return `<button type="button" class="mchip" data-m="${m.id}" style="--c:${CAT[m.cat].c}"><span>${m.e}</span>${esc(m.name)}</button>`; }).join("")}</div>
      <div class="cats" id="ad-cats">${CATS.map((c) => `<button type="button" class="cat" data-cat="${c.id}" style="--c:${c.c}"><span class="e">${c.e}</span>${c.name}</button>`).join("")}</div>
      <div class="fields">
        <div class="field"><span style="font-size:20px">📝</span><input id="ad-note" type="text" maxlength="60" placeholder="What was it? (optional)" value="${esc(st.note)}" enterkeyhint="done" /></div>
        <div class="field"><span style="font-size:20px">🗓️</span><span class="hint">When</span>
          <div class="daypills" id="ad-day">
            <button type="button" class="pill" data-day="${today}">Today</button>
            <button type="button" class="pill" data-day="${today - DAY}">Yesterday</button>
            <label class="pill" id="ad-pick"><span>Pick</span><input type="date" id="ad-date" max="${isoDay(today)}" /></label>
          </div></div>
        <div class="field"><span style="font-size:20px">🙈</span><label for="ad-hide" style="flex:1;font-size:16px">Hide details from squad</label><span class="switch"><input type="checkbox" id="ad-hide" ${st.hidden ? "checked" : ""}/><i></i></span></div>
      </div>
      <div class="keypad" id="ad-keys">${["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((k) => `<button type="button" class="key" data-k="${k}" aria-label="${k === "⌫" ? "Delete" : k}">${k}</button>`).join("")}</div>
      <div class="${existing ? "row-btns" : ""}" style="margin-top:12px">
        ${existing ? `<button class="btn danger" id="ad-del" aria-label="Delete">${svg("trash", 2)}</button>` : ""}
        <button class="btn primary" id="ad-save">${existing ? "Save changes" : "Add spend"}</button>
      </div>
    </div>`;
  openSheet(inner, (sh) => {
    const amtEl = $("#ad-amt", sh);
    const shake = () => { amtEl.classList.remove("shake"); void amtEl.offsetWidth; amtEl.classList.add("shake"); navigator.vibrate?.(30); };
    const paintAmt = () => {
      const [i, d] = st.amt.split(".");
      const ip = i ? Number(i).toLocaleString("en-IN") : "0";
      amtEl.classList.toggle("zero", !st.amt);
      amtEl.innerHTML = `<span class="cur">₹</span>${ip}${d !== undefined ? "." + d : ""}<span class="caret"></span>`;
      $("#ad-save", sh).disabled = !(Number(st.amt) > 0);
    };
    const paintCat = () => sh.querySelectorAll(".cat").forEach((b) => b.classList.toggle("on", b.dataset.cat === st.cat));
    const paintMer = () => sh.querySelectorAll(".mchip").forEach((b) => b.classList.toggle("on", b.dataset.m === st.merchant));
    paintMer();
    $("#ad-mer", sh).onclick = (e) => {
      const b = e.target.closest(".mchip"); if (!b) return;
      st.merchant = st.merchant === b.dataset.m ? "" : b.dataset.m;
      if (st.merchant) st.cat = MER[st.merchant].cat;
      paintMer(); paintCat();
    };
    if (st.merchant) $(`.mchip[data-m="${CSS.escape(st.merchant)}"]`, sh)?.scrollIntoView({ inline: "center", block: "nearest" });
    const paintDay = () => {
      let custom = true;
      sh.querySelectorAll("#ad-day .pill[data-day]").forEach((b) => { const on = Number(b.dataset.day) === st.day; b.classList.toggle("on", on); if (on) custom = false; });
      $("#ad-pick", sh).classList.toggle("on", custom);
      $("#ad-pick span", sh).textContent = custom ? new Date(st.day).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Pick";
    };
    paintAmt(); paintCat(); paintDay();

    $("#ad-keys", sh).onclick = (e) => {
      const k = e.target.closest(".key")?.dataset.k; if (!k) return;
      let v = st.amt;
      if (k === "⌫") v = v.slice(0, -1);
      else if (k === ".") { if (v.includes(".")) return shake(); v = (v || "0") + "."; }
      else {
        const [i, d] = v.split(".");
        if (d !== undefined && d.length >= 2) return shake();
        if (d === undefined && (i || "").length >= 7) return shake();
        v = v === "0" ? k : v + k;
      }
      st.amt = v; paintAmt();
    };
    $("#ad-cats", sh).onclick = (e) => { const b = e.target.closest(".cat"); if (!b) return; st.cat = b.dataset.cat; paintCat(); };
    $("#ad-day", sh).onclick = (e) => { const b = e.target.closest(".pill[data-day]"); if (!b) return; st.day = Number(b.dataset.day); paintDay(); };
    $("#ad-date", sh).onchange = (e) => { if (!e.target.value) return; const [y, m, d] = e.target.value.split("-").map(Number); const t = new Date(y, m - 1, d).getTime(); if (t > Date.now()) return; st.day = t; paintDay(); };
    $("#ad-note", sh).onkeydown = (e) => { if (e.key === "Enter") e.target.blur(); };
    $("#ad-save", sh).onclick = async () => {
      const amount = Number(st.amt);
      if (!(amount > 0)) return shake();
      let ts;
      if (existing && sod(existing.ts) === st.day) ts = existing.ts;
      else if (st.day === sod(Date.now())) ts = Date.now();
      else ts = st.day + 12 * 36e5;
      const data = { amount, cat: st.cat, merchant: st.merchant, note: $("#ad-note", sh).value.trim(), ts, hidden: $("#ad-hide", sh).checked };
      S.lastCat = st.cat; localStorage.setItem("kh-lastcat", st.cat);
      const before = sum(inRange(of(me()), som(0), som(1)));
      closeSheet();
      if (existing) { await store.updateExpense(existing.id, data); toast("✏️", "Updated"); }
      else {
        await store.addExpense(data);
        const c = CAT[st.cat], budget = budgetOf(me());
        const after = before + (ts >= som(0) ? amount : 0);
        if (before <= budget && after > budget) toast("💥", "That one tipped you over budget");
        else toast(st.merchant ? MER[st.merchant].e : c.e, `${fmt(amount)} on ${st.merchant ? MER[st.merchant].name : c.name.toLowerCase()} · ${pick(["logged!", "noted ✓", "tracked", "got it"])}`);
      }
    };
    const del = $("#ad-del", sh);
    if (del) del.onclick = async () => {
      if (!confirm("Delete this spend? This can't be undone.")) return;
      closeSheet(); await store.deleteExpense(existing.id); toast("🗑️", "Deleted");
    };
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    const scanBtn = sh.querySelector('[data-sheet="ok"]');
    if (!existing) scanBtn.onclick = () => { closeSheet(); pickScan(); };
  });
}

/* ---------------------------- Scan a screenshot (Gemini) ---------------------------- */
const scanInput = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", multiple: true, hidden: true });
document.body.appendChild(scanInput);
scanInput.addEventListener("change", () => {
  const files = [...scanInput.files].filter((f) => /^image\//.test(f.type)).slice(0, 5);
  scanInput.value = "";
  if (files.length) openScan(files);
});
// Must run inside the tap itself so iOS opens the photo picker
function pickScan() { scanInput.click(); }

async function shrink(file) {
  // Screenshots are tall: keep the long side ≤ 2000px so small text stays readable, send as JPEG
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
  const data = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });
  return { data, mimeType: "image/jpeg" };
}

function scanPrompt(n) {
  const t = new Date();
  return `You are reading ${n} screenshot(s) from an Indian user's phone: payment apps (Google Pay, PhonePe, Paytm, bank SMS), food delivery (Zomato, Swiggy), quick commerce (Zepto, Blinkit, Instamart, BigBasket), shopping (Amazon, Flipkart, Myntra), tickets (BookMyShow, District), rides (Uber, Ola, Rapido) and similar.
Today is ${isoDay(t)} (${t.toLocaleDateString("en-IN", { weekday: "long" })}), India time.

Extract every money-OUT spend the user made. Rules:
- One entry per real transaction or order. If the same order shows in several screenshots (order summary and payment confirmation), list it once.
- Skip money received, refunds, cashback, failed or pending payments, and transfers between the user's own accounts.
- amount: final amount actually paid in INR (after discounts; including delivery, packaging, taxes, tips), a plain number.
- date: YYYY-MM-DD. Resolve "Today", "Yesterday" and weekdays from today's date. If the year is missing, use the most recent date not in the future.
- time: "HH:MM" 24-hour if visible, else "".
- merchant: one of these ids when it matches, else "": ${MERCHANTS.map((m) => m.id).join(", ")}. merchantName: the shop, app or payee name as shown.
- cat: one of ${CATS.map((c) => c.id).join(", ")}. For UPI payments to a shop or person, judge from the name (a vegetable vendor is groceries, a cafe is coffee; a person's name with no clue is other).
- note: under 40 characters saying what it was, e.g. "Chicken biryani + raita" or "UPI to Ramesh Kumar".
- items: ONLY for grocery and shopping orders whose line items are visible. Each item: n (short clean product name), q (pack size or quantity as shown, e.g. "500 ml x 2", or ""), p (price paid for that line, number, 0 if not shown), g (one of ${GROUPS.map((g) => g.id).join(", ")}). Eggs, chicken and fish are meat. Rice, atta, dal, oil, spices and sugar are staples. Add delivery or handling fees as an item with g "other" only if shown. Restaurant orders get items: [] and the dishes go in note.
If you can't read any spend, return {"spends":[],"problem":"short reason"}.

Reply with only JSON in exactly this shape:
{"spends":[{"date":"2026-12-01","time":"20:15","amount":432,"merchant":"zepto","merchantName":"Zepto","cat":"groceries","note":"Weekly veggies","items":[{"n":"Tomato","q":"500 g","p":32,"g":"vegetables"}]}],"problem":""}`;
}

function parseScan(text) {
  let raw = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const a = raw.indexOf("{"), b = raw.lastIndexOf("}");
  const data = JSON.parse(a >= 0 ? raw.slice(a, b + 1) : raw);
  const list = (Array.isArray(data?.spends) ? data.spends : []).map((x) => {
    const amount = Math.round(Number(String(x?.amount ?? "").replace(/[^\d.]/g, "")) * 100) / 100;
    const merchant = MER[x?.merchant] ? x.merchant : "";
    const cat = CAT[x?.cat] ? x.cat : merchant ? MER[merchant].cat : "other";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(x?.date || "") ? x.date : isoDay(Date.now());
    const time = /^\d{1,2}:\d{2}$/.test(x?.time || "") ? x.time.padStart(5, "0") : "";
    const name = String(x?.merchantName || "").slice(0, 40);
    let note = String(x?.note || "").slice(0, 60);
    if (!merchant && name && !note.toLowerCase().includes(name.toLowerCase())) note = (name + (note ? " · " + note : "")).slice(0, 80);
    const items = Array.isArray(x?.items) ? x.items.filter((i) => i && i.n).slice(0, 80).map((i) => ({ n: String(i.n).slice(0, 60), q: String(i.q || "").slice(0, 20), p: Math.round((Number(i.p) || 0) * 100) / 100, g: GRP[i.g] ? i.g : "other" })) : [];
    return { amount, merchant, cat, date, time, note, items, on: true };
  }).filter((x) => x.amount > 0);
  return { list, problem: String(data?.problem || "") };
}

const tsOf = (x) => { let t = new Date(`${x.date}T${x.time || "12:00"}:00`).getTime(); if (!Number.isFinite(t) || t > Date.now()) t = Date.now(); return t; };
function markDupes(list) {
  const mine = of(me());
  for (const x of list) {
    const t = tsOf(x);
    x.dupe = mine.some((e) => sod(e.ts) === sod(t) && Math.abs(e.amount - x.amount) < 1 && (!x.merchant || !e.merchant || e.merchant === x.merchant));
    if (x.dupe) x.on = false;
  }
}

function openScan(files) {
  const urls = files.map((f) => URL.createObjectURL(f));
  const st = { phase: "reading", list: [], problem: "", ctl: { cancelled: false } };
  openSheet(`${head("Scan", "Cancel")}<div class="sh-body" id="sc-body"></div>`, (sh) => {
    const body = $("#sc-body", sh);
    const cleanup = () => { st.ctl.cancelled = true; urls.forEach((u) => URL.revokeObjectURL(u)); };
    sh.querySelector('[data-sheet="cancel"]').onclick = () => { cleanup(); closeSheet(); };
    const thumbs = () => `<div class="sc-thumbs">${urls.map((u) => `<img src="${u}" alt="" />`).join("")}</div>`;

    const card = (x, i) => {
      const m = MER[x.merchant], c = CAT[x.cat];
      const itemsSum = x.items.reduce((a, it) => a + (Number(it.p) || 0), 0);
      return `<article class="sc-card ${x.on ? "" : "off"}" data-i="${i}" style="--c:${c.c}">
        <div class="sc-top">
          <button class="rv-check" data-act2="toggle" aria-label="${x.on ? "Skip" : "Include"} this spend">${x.on ? "✓" : ""}</button>
          <div class="ic">${m ? m.e : c.e}</div>
          <select class="sc-mer" data-f="merchant" aria-label="App or shop"><option value="">${esc(x.note && !m ? "Other shop" : "No app")}</option>${MERCHANTS.map((mm) => `<option value="${mm.id}" ${mm.id === x.merchant ? "selected" : ""}>${mm.e} ${esc(mm.name)}</option>`).join("")}</select>
          <label class="sc-amt num">₹<input data-f="amount" inputmode="decimal" value="${x.amount}" aria-label="Amount" /></label>
        </div>
        ${x.dupe ? `<div class="sc-warn">Looks like you've already logged this one, so it's unticked.</div>` : ""}
        <div class="sc-grid">
          <select data-f="cat" aria-label="Category">${CATS.map((k) => `<option value="${k.id}" ${k.id === x.cat ? "selected" : ""}>${k.e} ${k.name}</option>`).join("")}</select>
          <input type="date" data-f="date" value="${x.date}" max="${isoDay(Date.now())}" aria-label="Date" />
        </div>
        <input class="sc-note" data-f="note" value="${esc(x.note)}" maxlength="60" placeholder="What was it?" aria-label="Note" />
        ${x.items.length ? `<div class="sc-items">
          <div class="sc-ih"><span>${x.items.length} item${x.items.length > 1 ? "s" : ""}</span><span class="num">${fmt(itemsSum)}</span></div>
          ${x.items.map((it, j) => `<div class="sc-it" data-j="${j}">
            <select data-g aria-label="Item type">${GROUPS.map((g) => `<option value="${g.id}" ${g.id === it.g ? "selected" : ""}>${g.e}</option>`).join("")}</select>
            <input data-n value="${esc(it.n)}" aria-label="Item name" />
            <input data-p class="num" inputmode="decimal" value="${it.p || ""}" placeholder="₹" aria-label="Item price" />
            <button data-act2="rm-item" aria-label="Remove item">✕</button>
          </div>`).join("")}
        </div>` : ""}
      </article>`;
    };
    const footer = () => {
      const on = st.list.filter((x) => x.on);
      return on.length ? `Add ${on.length} spend${on.length > 1 ? "s" : ""} · ${fmt(on.reduce((a, x) => a + (Number(x.amount) || 0), 0))}` : "Nothing selected";
    };
    const paint = () => {
      if (st.phase === "reading") {
        body.innerHTML = `${thumbs()}
          <div class="sc-reading"><div class="sc-spark">✨</div><b>Reading your screenshot${urls.length > 1 ? "s" : ""}…</b><span>Picking out amounts, dates, apps and items</span></div>
          <div class="sc-skel"><i></i><i></i><i></i></div>`;
      } else if (st.phase === "error") {
        body.innerHTML = `${thumbs()}<div class="empty"><div class="art">🧐</div><h4>Couldn't read that</h4><p>${esc(st.problem)}</p></div>
          <button class="btn primary" id="sc-retry">Try again</button><button class="btn plain" id="sc-other">Choose other screenshots</button><button class="btn plain" id="sc-manual">Add it by hand</button>`;
        $("#sc-retry", body).onclick = run;
        $("#sc-other", body).onclick = () => { cleanup(); closeSheet(); pickScan(); };
        $("#sc-manual", body).onclick = () => { cleanup(); closeSheet(); setTimeout(() => openAdd(), 320); };
      } else {
        const total = st.list.reduce((a, x) => a + x.amount, 0);
        body.innerHTML = `<div class="sc-found"><span class="sc-badge">✨ Found ${st.list.length} spend${st.list.length > 1 ? "s" : ""}</span><b class="num">${fmt(total)}</b><small>Check the details, fix anything that's off, then add.</small></div>
          <div id="sc-cards">${st.list.map(card).join("")}</div>
          <button class="btn primary" id="sc-add">${footer()}</button>
          <button class="btn plain" id="sc-more">Scan another</button>`;
        bindCards();
      }
    };
    const refreshFooter = () => { const b = $("#sc-add", body); if (b) { b.textContent = footer(); b.disabled = !st.list.some((x) => x.on); } };
    function bindCards() {
      const wrap = $("#sc-cards", body);
      wrap.addEventListener("input", (e) => {
        const cardEl = e.target.closest(".sc-card"); if (!cardEl) return;
        const x = st.list[+cardEl.dataset.i];
        const f = e.target.dataset.f;
        if (f === "amount") x.amount = Math.round((Number(e.target.value.replace(/[^\d.]/g, "")) || 0) * 100) / 100;
        else if (f === "note") x.note = e.target.value;
        const row = e.target.closest(".sc-it");
        if (row) { const it = x.items[+row.dataset.j]; if (e.target.hasAttribute("data-n")) it.n = e.target.value; if (e.target.hasAttribute("data-p")) it.p = Number(e.target.value.replace(/[^\d.]/g, "")) || 0; }
        refreshFooter();
      });
      wrap.addEventListener("change", (e) => {
        const cardEl = e.target.closest(".sc-card"); if (!cardEl) return;
        const i = +cardEl.dataset.i, x = st.list[i];
        const f = e.target.dataset.f;
        if (f === "merchant") { x.merchant = e.target.value; if (x.merchant) x.cat = MER[x.merchant].cat; }
        else if (f === "cat") x.cat = e.target.value;
        else if (f === "date" && e.target.value) x.date = e.target.value;
        const row = e.target.closest(".sc-it");
        if (row && e.target.hasAttribute("data-g")) x.items[+row.dataset.j].g = e.target.value;
        if (f === "merchant" || f === "cat") { cardEl.outerHTML = card(x, i); }
        refreshFooter();
      });
      wrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-act2]"); if (!btn) return;
        const cardEl = btn.closest(".sc-card"); const i = +cardEl.dataset.i, x = st.list[i];
        if (btn.dataset.act2 === "toggle") x.on = !x.on;
        if (btn.dataset.act2 === "rm-item") x.items.splice(+btn.closest(".sc-it").dataset.j, 1);
        cardEl.outerHTML = card(x, i);
        refreshFooter();
      });
      $("#sc-more", body).onclick = () => { cleanup(); closeSheet(); pickScan(); };
      $("#sc-add", body).onclick = async () => {
        const chosen = st.list.filter((x) => x.on && x.amount > 0);
        if (!chosen.length) return;
        cleanup(); closeSheet();
        for (const x of chosen) {
          const items = x.items.filter((it) => String(it.n).trim());
          await store.addExpense({ amount: x.amount, cat: x.cat, merchant: x.merchant, note: String(x.note || "").trim(), ts: tsOf(x), hidden: false, items: items.length ? items : undefined, source: "scan" });
        }
        toast("✨", `Added ${chosen.length} spend${chosen.length > 1 ? "s" : ""} · ${fmt(chosen.reduce((a, x) => a + x.amount, 0))}`);
        S.tab = "home"; render();
      };
      refreshFooter();
    }
    async function run() {
      st.phase = "reading"; paint();
      try {
        const images = await Promise.all(files.map(shrink));
        const text = await store.scan(scanPrompt(files.length), images);
        if (st.ctl.cancelled) return;
        const { list, problem } = parseScan(text);
        if (!list.length) { st.phase = "error"; st.problem = problem || "No spends found in that screenshot. Try one that shows the amount and date clearly."; }
        else { markDupes(list); st.list = list; st.phase = "results"; }
      } catch (e) {
        if (st.ctl.cancelled) return;
        console.error(e);
        const msg = String(e?.message || e);
        st.phase = "error";
        st.problem = /quota|429|RESOURCE_EXHAUSTED/i.test(msg) ? "The free Gemini limit is used up for now. Try again in a little while, or add it by hand."
          : /network|fetch|offline/i.test(msg) || !navigator.onLine ? "You seem to be offline. Scanning needs internet."
          : e instanceof SyntaxError ? "The answer came back garbled. Tap Try again."
          : "Something went wrong reading that. Tap Try again.";
      }
      paint();
    }
    run();
  });
}

function openProfile() {
  const p = prof(me());
  openSheet(`${head("Profile", "Cancel", "Save")}<div class="sh-body">${profileFormHTML(p)}</div>`, (sh) => {
    const save = bindProfileForm(sh, () => { closeSheet(); toast(prof(me()).emoji || "✨", "Profile saved"); });
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    sh.querySelector('[data-sheet="ok"]').onclick = save;
  });
}

function openAllHistory() {
  openSheet(`${head("All my spends", "Done")}<div class="sh-body">${groupedList(of(me()), true)}</div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    sh.addEventListener("click", (e) => {
      const id = e.target.closest("[data-act^='edit:']")?.dataset.act.slice(5);
      if (!id) return;
      e.stopPropagation();
      const ex = store.expenses.find((x) => x.id === id);
      closeSheet(); setTimeout(() => openAdd(ex), 300);
    });
  });
}

function openInstallHelp() {
  openSheet(`${head("Add to Home Screen", "Done")}<div class="sh-body" style="padding-top:12px">
    <div class="card pad"><ol class="steps">
      <li><b class="n">1</b><span>Open this app's link in <b>Safari</b> on your iPhone.</span></li>
      <li><b class="n">2</b><span>Tap the <b>Share</b> button <svg class="share-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS.share}</svg> at the bottom.</span></li>
      <li><b class="n">3</b><span>Scroll and choose <b>Add to Home Screen</b>, then <b>Add</b>.</span></li>
      <li><b class="n">4</b><span>Open Kharcha from your Home Screen and sign in once more — the installed app keeps its own login.</span></li>
    </ol></div>
    <p class="foot">It runs full-screen, works offline, and syncs when you're back online.</p></div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
  });
}

async function exportCSV() {
  const rows = [["Date", "Time", "Category", "Amount (INR)", "Note", "Hidden from squad"]];
  for (const e of [...of(me())].sort((a, b) => a.ts - b.ts)) {
    const d = new Date(e.ts);
    rows.push([isoDay(e.ts), d.toTimeString().slice(0, 5), (CAT[e.cat] || CAT.other).name, e.amount, e.note || "", e.hidden ? "yes" : "no"]);
  }
  const csv = rows.map((r) => r.map((v) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\n");
  const name = `kharcha-${isoDay(Date.now())}.csv`;
  const file = new File([csv], name, { type: "text/csv" });
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: "Kharcha export" }); return; }
  } catch (e) { if (e?.name === "AbortError") return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

async function invite() {
  const url = location.href.split("?")[0];
  const text = "Join our Kharcha squad 💸 — track spends together. Open in Safari, then Share → Add to Home Screen:";
  try { if (navigator.share) { await navigator.share({ title: "Kharcha", text, url }); return; } } catch (e) { if (e?.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); toast("📋", "Invite link copied"); } catch { toast("🔗", url); }
}

/* ================================================================== */
/* Toast                                                               */
/* ================================================================== */
let toastTimer;
function toast(emoji, text) {
  const root = $("#toast-root");
  root.innerHTML = `<div class="toast"><span class="e">${esc(emoji)}</span><span>${esc(text)}</span></div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { const t = $(".toast", root); if (t) { t.classList.add("out"); setTimeout(() => t.remove(), 300); } }, 2300);
}

/* ================================================================== */
/* Actions (delegated)                                                 */
/* ================================================================== */
document.addEventListener("click", async (ev) => {
  const el = ev.target.closest("[data-act]");
  if (!el || el.closest("#sheet-root")) return;
  const [act, a1, a2] = el.dataset.act.split(":");
  switch (act) {
    case "tab": S.tab = a1; S.picker = null; render(); break;
    case "add": openAdd(); break;
    case "edit": { const ex = store.expenses.find((x) => x.id === a1); if (ex && ex.uid === me()) openAdd(ex); break; }
    case "picker": S.picker = S.picker === a1 ? null : a1; render(); break;
    case "react": {
      const ex = store.expenses.find((x) => x.id === a1); if (!ex || ex.uid === me()) break;
      const cur = ex.reactions?.[me()];
      S.picker = null;
      await store.react(a1, cur === a2 ? null : a2);
      render();
      const btn = [...document.querySelectorAll(`.rx[data-act="react:${CSS.escape(a1)}:${a2}"]`)][0];
      btn?.classList.add("pop");
      break;
    }
    case "range": S.squadRange = a1; render(); break;
    case "mate": S.statsWho = a1; S.statsOffset = 0; S.tab = "stats"; render(); break;
    case "who": S.statsWho = a1; render(); break;
    case "month": S.statsOffset = Math.min(0, Math.max(-24, S.statsOffset + Number(a1))); render(); break;
    case "profile": openProfile(); break;
    case "see-all": openAllHistory(); break;
    case "export": exportCSV(); break;
    case "scan": pickScan(); break;
    case "install-help": openInstallHelp(); break;
    case "invite": invite(); break;
    case "dismiss-install": localStorage.setItem("kh-install-x", "1"); render(); break;
    case "signout": if (store.mode === "demo" || confirm("Sign out of Kharcha?")) { S.tab = "home"; S.heroShown = 0; await store.signOut(); } break;
    case "demo-reset": localStorage.removeItem("kharcha-demo-v1"); location.reload(); break;
    case "demo-in": await store.signIn(); break;
    case "auth-mode": S.authMode = a1; S.authErr = ""; $app.dataset.view = ""; render(); break;
    case "forgot": {
      const email = $("#auth input[name=email]")?.value.trim();
      if (!email) { S.authErr = "Type your email above first, then tap “Forgot password?”."; render(); break; }
      try { await store.resetPassword(email); toast("📧", "Reset link sent — check your inbox"); } catch (e) { S.authErr = authError(e); render(); }
      break;
    }
  }
});
