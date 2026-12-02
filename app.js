import { createStore } from "./store.js?v=10";
import { CATS, CAT, MERCHANTS, MER, GROUPS, GRP } from "./catalog.js?v=10";
import { shrink, scanPrompt, parseScan } from "./scan.js?v=10";
import { computeShares, computePaid, shareOf, netBalances, pairwise, between, simplify, upiLinks } from "./money.js?v=10";

/* ================================================================== */
/* Constants                                                           */
/* ================================================================== */
const PRIVATE = { id: "private", name: "Private", e: "🙈", c: "#8E8E93" };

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
// Quick log from an iOS Shortcut / Siri: ?log=1&amt=250&cat=food&m=zomato&note=...
{
  const q = new URLSearchParams(location.search);
  if (q.has("log")) {
    S.quickLog = { amt: q.get("amt") || "", cat: q.get("cat") || "", merchant: q.get("m") || "", note: (q.get("note") || "").slice(0, 60) };
    q.delete("log"); q.delete("amt"); q.delete("cat"); q.delete("m"); q.delete("note");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
  }
}
const $app = document.getElementById("app");

/* ================================================================== */
/* Derived data                                                        */
/* ================================================================== */
const me = () => store.user?.uid;
const prof = (uid) => store.profiles[uid] || { uid, name: "Someone", emoji: "🙂", color: "#8E8E93", budget: 20000 };
const nameOf = (uid) => (uid === me() ? "You" : prof(uid).name || "Someone");
const members = () => Object.values(store.profiles).sort((a, b) => (a.uid === me() ? -1 : b.uid === me() ? 1 : (a.name || "").localeCompare(b.name || "")));
const inRange = (list, a, b) => list.filter((e) => e.ts >= a && e.ts < b);
// Every spend we know about: the live window plus all split spends (balances need all of them)
const pendingDel = new Map(); // id -> timer (deletes wait 5 s so they can be undone)
const allExp = () => { const m = new Map(); for (const e of store.expenses) if (!pendingDel.has(e.id)) m.set(e.id, e); for (const e of store.splitExpenses || []) if (!pendingDel.has(e.id)) m.set(e.id, e); return [...m.values()].sort((a, b) => b.ts - a.ts); };
function deleteWithUndo(e) {
  if (!e || pendingDel.has(e.id)) return;
  pendingDel.set(e.id, setTimeout(() => { pendingDel.delete(e.id); store.deleteExpense(e.id); }, 5200));
  render();
  toast("🗑️", `Deleted ${e.note || MER[e.merchant]?.name || CAT[e.cat]?.name || "spend"}`, { action: "Undo", onAction: () => { clearTimeout(pendingDel.get(e.id)); pendingDel.delete(e.id); render(); toast("↩️", "Restored"); } });
}
const findExp = (id) => allExp().find((e) => e.id === id);
// A spend as one person experiences it: split spends count only their share (opening balances aren't spending)
function asShare(e, uid) {
  if (e.source === "opening") return null;
  const sh = shareOf(e, uid);
  if (!sh) return null;
  if (!e.isSplit) return e;
  const k = e.amount ? sh / e.amount : 0;
  return { ...e, amount: sh, full: e.amount, items: Array.isArray(e.items) ? e.items.map((i) => ({ ...i, p: Math.round(i.p * k * 100) / 100 })) : e.items };
}
const forUser = (list, uid) => list.map((e) => asShare(e, uid)).filter(Boolean);
const of = (uid) => forUser(allExp(), uid);
const canEdit = (e) => !!e && (e.uid === me() || (e.isSplit && (e.members || []).includes(me())));
const ymOf = (t) => isoDay(t).slice(0, 7);
function activeTrip() {
  const today = isoDay(Date.now());
  return (store.trips || []).filter((t) => !t.archived && (t.members || []).includes(me()) && t.start && t.start <= today && (!t.end || t.end >= today)).sort((a, b) => (b.start || "").localeCompare(a.start || ""))[0] || null;
}
const tripById = (id) => (store.trips || []).find((t) => t.id === id);
const myTrips = () => (store.trips || []).filter((t) => (t.members || []).includes(me())).sort((a, b) => (b.start || "").localeCompare(a.start || ""));
const catFor = (e, viewer = me()) => (e.hidden && e.uid !== viewer ? PRIVATE : CAT[e.cat] || CAT.other);
const merFor = (e, viewer = me()) => (e.hidden && e.uid !== viewer ? null : e.merchant ? MER[e.merchant] || { id: e.merchant, name: String(e.merchant), e: "🏷️" } : null);
const budgetOf = (uid) => Math.max(1, Number(prof(uid).budget) || 20000);

function byCat(list, viewer) {
  const m = {};
  for (const e of list) { const c = catFor(e, viewer); (m[c.id] ||= { ...c, total: 0, n: 0 }); m[c.id].total += e.amount; m[c.id].n++; }
  return Object.values(m).sort((a, b) => b.total - a.total);
}
// Monthly bills: log any that are due this month and not yet logged (runs on this user's device)
const recurringDone = new Set();
async function runRecurring() {
  const ym = ymOf(Date.now()), today = new Date().getDate();
  for (const r of store.recurring || []) {
    if (!r.active || r.uid !== me() || r.last === ym || today < r.day || recurringDone.has(r.id + ym)) continue;
    recurringDone.add(r.id + ym);
    const d = new Date(); d.setDate(r.day); d.setHours(9, 0, 0, 0);
    await store.update("recurring", r.id, { last: ym });
    await store.addExpense({ amount: r.amount, cat: r.cat, merchant: r.merchant, note: r.note, ts: Math.min(d.getTime(), Date.now()), hidden: false, source: "recurring", recurringId: r.id });
    toast("🔁", `Logged ${r.note || MER[r.merchant]?.name || CAT[r.cat]?.name} · ${fmt(r.amount)}`);
  }
}
const upcomingBills = () => { const ym = ymOf(Date.now()), today = new Date().getDate(); return (store.recurring || []).filter((r) => r.active && r.uid === me() && r.last !== ym && r.day > today); };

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
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
  store = await createStore();
  store.on((evt) => {
    applyCustomCats();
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
    bindFab($(".fab", $app));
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
  runRecurring();
  if (!S.celebrated && store.loaded) { S.celebrated = true; setTimeout(celebrateMilestones, 1200); }
  if (S.quickLog) { const q = S.quickLog; S.quickLog = null; setTimeout(() => openAdd(null, q), 350); }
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
      <div class="field"><label for="pf-upi" style="width:96px">UPI ID</label><input id="pf-upi" type="email" autocapitalize="off" autocomplete="off" spellcheck="false" value="${esc(p.upi || "")}" placeholder="name@okaxis (for settle up)" /></div>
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
    const upi = $("#pf-upi", root).value.trim().toLowerCase();
    if (upi && !/^[a-z0-9.\-_]{2,}@[a-z]{2,}$/.test(upi)) { $("#pf-upi", root).focus(); return toast("💳", "That UPI ID doesn't look right"); }
    await store.saveProfile({ name, budget, emoji: st.emoji, color: st.color, upi });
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
  const bills = upcomingBills(), billsTotal = bills.reduce((a, r) => a + r.amount, 0);
  const perDay = left - billsTotal > 0 ? (left - billsTotal) / daysLeft : 0;
  const myNet = netBalances(store.splitExpenses || [], store.settlements || [])[me()] || 0;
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
      ${bills.length ? `<div class="bills-line">🔁 ${fmt(billsTotal)} in bills still to come (${bills.slice(0, 2).map((r) => esc(r.note || MER[r.merchant]?.name || "bill")).join(", ")}${bills.length > 2 ? "…" : ""})</div>` : ""}
      <div class="bar ${left < 0 ? "over" : ""}"><i style="width:${pct}%"></i></div>
      <div class="row"><span class="num">${left >= 0 ? fmt(left) + " left" : "Budget blown 💥"}</span><span class="num">of ${fmt(budget)}</span></div>
      <div class="spark" aria-label="Last 7 days">${days.map((x, i) => `<div class="${i === 6 ? "today" : ""}"><b style="height:${Math.max(6, (x.v / mx) * 100)}%"></b><small>${new Date(x.d).toLocaleDateString("en-IN", { weekday: "narrow" })}</small></div>`).join("")}</div>
    </div>
    ${Math.abs(myNet) >= 1 ? `<button class="install" style="margin:12px 0 0;width:100%;text-align:left" data-act="go-bal"><div class="e">${myNet > 0 ? "🤑" : "🫣"}</div><div class="tx"><b>${myNet > 0 ? `Your squad owes you ${fmt(myNet)}` : `You owe ${fmt(-myNet)} in splits`}</b>Tap to see balances and settle up</div><span class="chev">›</span></button>` : ""}
    <div class="tiles">
      <div class="tile"><div class="k">☀️ Today</div><div class="v num">${fmt(sum(today))}</div><div class="s">${today.length ? today.length + " spend" + (today.length > 1 ? "s" : "") : "Nothing yet"}</div></div>
      <div class="tile"><div class="k">📆 vs ${monthName(lmStart, false)}</div>${delta === null ? `<div class="v">—</div><div class="s">No data to compare</div>` : `<div class="v num ${delta > 0 ? "up" : "down"}">${delta > 0 ? "↑" : "↓"} ${Math.abs(delta)}%</div><div class="s">Same days last month</div>`}</div>
    </div>
    ${cats.length ? `<div class="section-h"><h3>Where it went</h3><button class="link" data-act="tab:stats">Insights</button></div>
    <div class="hscroll">${cats.map((c) => `<div class="catcard tap" data-act="hdrill:${c.id}" style="--c:${c.c}"><div class="e">${c.e}</div><div class="n">${c.name}</div><div class="a num">${fmtK(c.total)}</div><div class="p"><i style="width:${(c.total / spent) * 100}%"></i></div></div>`).join("")}</div>` : ""}
    <div class="section-h"><h3>Recent</h3><span class="sec-acts"><button class="icon-btn" data-act="search" aria-label="Search spends">🔍</button>${mine.length > 25 ? `<button class="link" data-act="see-all">See all</button>` : ""}</span></div>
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
    <div class="list">${g.items.map((e) => itemHTML(e, editable && canEdit(findExp(e.id) || e))).join("")}</div>`).join("");
}
function itemHTML(e, editable) {
  const c = catFor(e), m = merFor(e);
  const nItems = Array.isArray(e.items) ? e.items.length : 0;
  const rx = Object.values(e.reactions || {}).filter((r) => REACTS.includes(r));
  const row = itemRow(e, editable, c, m, nItems, rx);
  if (!editable) return row;
  const canSplit = !e.isSplit && e.uid === me() && members().length > 1;
  const nC = commentCount(e.id);
  return `<div class="sw" data-sw="${esc(e.id)}" data-cansplit="${canSplit ? 1 : 0}">
    ${canSplit ? `<div class="sw-left"><button data-swa="split" aria-label="Split">👥<span>Split</span></button></div>` : ""}
    <div class="sw-right"><button data-swa="chat" aria-label="Comments">💬<span>${nC || "Chat"}</span></button><button data-swa="edit" aria-label="Edit">✏️<span>Edit</span></button><button data-swa="del" class="red" aria-label="Delete">🗑️<span>Delete</span></button></div>
    ${row}</div>`;
}
function itemRow(e, editable, c, m, nItems, rx) {
  return `<button class="item" ${editable ? `data-act="edit:${esc(e.id)}"` : ""}>
    <div class="ic" style="--c:${c.c}">${c.e}</div>
    <div class="tx"><div class="t1">${esc(e.note) || (m ? esc(m.name) : c.name)}</div><div class="t2">${e.full ? `<span class="split-tag">👥 of ${fmt(e.full)}</span> · ` : ""}${e.tripId && tripById(e.tripId) ? `${esc(tripById(e.tripId).emoji)} · ` : ""}${m ? `${m.e} ${esc(m.name)} · ` : ""}${c.name} · ${timeOf(e.ts)}${nItems ? ` · ${nItems} item${nItems > 1 ? "s" : ""}` : ""}${e.hidden ? " · 🙈" : ""}${rx.length ? " · " + rx.join("") : ""}</div></div>
    <div style="text-align:right"><div class="amt num">${fmt(e.amount)}</div>${e.pending ? '<div class="pend">syncing…</div>' : commentCount(e.id) ? `<div class="pend">💬 ${commentCount(e.id)}</div>` : ""}</div>
  </button>`;
}

/* ---------------------------- Squad ---------------------------- */
function squadHTML() {
  const seg = S.squadSeg || "balances";
  const net = netBalances(store.splitExpenses || [], store.settlements || []);
  const mine = net[me()] || 0;
  const body = seg === "trips" ? tripsHTML() : seg === "feed" ? feedHTML() : balancesHTML();
  return `<h1 class="large-title">Squad</h1>
    <p class="subtitle">${seg === "balances" ? (Math.abs(mine) < 1 ? "Everyone's square with you ✨" : mine > 0 ? `You're owed <b class="num">${fmt(mine)}</b> overall` : `You owe <b class="num">${fmt(-mine)}</b> overall`) : seg === "trips" ? "Plan it, spend it, split it." : "Who's the thriftiest? Lowest share of budget wins."}</p>
    <div class="seg" style="margin-bottom:18px">${[["balances", "💸 Balances"], ["trips", "🧳 Trips"], ["feed", "📣 Feed"]].map(([k, l]) => `<button class="${seg === k ? "on" : ""}" data-act="sseg:${k}">${l}</button>`).join("")}</div>
    ${body}`;
}

function feedHTML() {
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
function chipsFor(e, mine) {
  const rx = e.reactions || {};
  const counts = {};
  for (const r of Object.values(rx)) counts[r] = (counts[r] || 0) + 1;
  const myR = rx[me()];
  return Object.entries(counts).filter(([emo]) => REACTS.includes(emo)).map(([emo, n]) => `<button class="rx ${myR === emo ? "mine" : ""}" ${mine ? "" : `data-act="react:${esc(e.id)}:${emo}"`}>${emo}${n > 1 ? `<small>${n}</small>` : ""}</button>`).join("");
}
function postShell(e, verbHTML, mine, chips) {
  const c = catFor(e);
  const author = e.isSplit ? (Object.keys(e.paidBy || {})[0] || e.uid) : e.uid;
  return `<div class="post">
    ${avatar(author, "sm")}
    <div class="tx">
      <div class="who">${verbHTML}</div>
      ${e.note && c.id !== "private" ? `<div class="note">“${esc(e.note)}”</div>` : ""}
      ${Array.isArray(e.items) && e.items.length && c.id !== "private" ? `<div class="note">${basketLine(e.items)} · ${e.items.length} item${e.items.length > 1 ? "s" : ""}</div>` : ""}
      <div class="when">${rel(e.ts)}${e.tripId && tripById(e.tripId) ? ` · ${esc(tripById(e.tripId).emoji)} ${esc(tripById(e.tripId).name)}` : ""}</div>
      <div class="reacts">${chips}${mine ? "" : `<button class="rx add" data-act="picker:${esc(e.id)}" aria-label="React">${S.picker === e.id ? "✕" : "＋😀"}</button>`}<button class="rx add" data-act="comments:${esc(e.id)}" aria-label="Comments">💬${commentCount(e.id) ? `<small>${commentCount(e.id)}</small>` : ""}</button></div>
      ${S.picker === e.id ? `<div class="picker">${REACTS.map((r) => `<button data-act="react:${esc(e.id)}:${r}">${r}</button>`).join("")}</div>` : ""}
    </div>
  </div>`;
}
function postHTML(e) {
  const c = catFor(e), mine = e.uid === me();
  const m = merFor(e);
  if (e.isSplit) {
    const payers = Object.keys(e.paidBy || {});
    const n = Object.keys(e.shares || {}).length;
    const what = m ? `${m.e} ${esc(m.name)}` : `${c.e} ${c.name.toLowerCase()}`;
    const who = payers.length === 1 ? `<b>${esc(nameOf(payers[0]))}</b> paid` : `<b>${payers.length} people</b> paid`;
    return postShell(e, `${who} <b class="num">${fmt(e.amount)}</b> for ${what} · split ${n} way${n === 1 ? "" : "s"}${e.source === "opening" ? " (opening balance)" : ""}`, mine, chipsFor(e, mine));
  }
  const amt = `<b class="num">${fmt(e.amount)}</b>`;
  const verb = c.id === "private" ? `spent ${amt} on something 🙈 secret` : m ? `spent ${amt} on ${m.e} ${esc(m.name)}` : `spent ${amt} on ${c.e} ${c.name.toLowerCase()}`;
  return postShell(e, `<b>${esc(nameOf(e.uid))}</b> ${verb}`, mine, chipsFor(e, mine));
}

/* ---------------------------- Balances (Splitwise-style) ---------------------------- */
function balancesHTML() {
  const splits = store.splitExpenses || [], setts = store.settlements || [];
  const pw = pairwise(splits, setts);
  const others = members().filter((p) => p.uid !== me());
  const plan = simplify(netBalances(splits, setts));
  const activity = [...splits.map((e) => ({ k: "e", t: e.ts, e })), ...setts.map((x) => ({ k: "s", t: x.ts, x }))].sort((a, b) => b.t - a.t).slice(0, 40);
  return `
    <div class="bal-actions">
      <button class="btn primary" data-act="split-new">👥 Split a spend</button>
      <button class="btn plain" data-act="settle-any">💸 Settle up</button>
    </div>
    <div class="section-h"><h3>With each person</h3></div>
    ${others.length ? `<div class="list">${others.map((p) => {
      const v = between(pw, me(), p.uid);
      const st = Math.abs(v) < 1 ? `<span class="bal-zero">settled up</span>` : v > 0 ? `<span class="bal-pos">owes you <b class="num">${fmt(v)}</b></span>` : `<span class="bal-neg">you owe <b class="num">${fmt(-v)}</b></span>`;
      return `<button class="mate" data-act="person:${esc(p.uid)}">${avatar(p.uid)}<div class="tx"><div class="t1">${esc(p.name || "Someone")}</div><div class="t2">${st}</div></div><span class="chev">›</span></button>`;
    }).join("")}</div>` : `<div class="card"><div class="empty"><div class="art">👯</div><h4>Just you so far</h4><p>Once friends join, you can split with them here.</p></div></div>`}
    ${plan.length > 1 || plan.some((x) => x.from !== me() && x.to !== me()) ? `<div class="section-h"><h3>Fewest payments</h3><span style="color:var(--sub);font-size:13px">settles everyone</span></div>
    <div class="card pad plan">${plan.map((x) => `<div class="plan-row">${avatar(x.from, "sm")}<span class="plan-arrow">→</span>${avatar(x.to, "sm")}<span class="tx"><b>${esc(nameOf(x.from))}</b> pays <b>${esc(x.to === me() ? "you" : nameOf(x.to))}</b></span><b class="num">${fmt(x.amount)}</b>${x.from === me() || x.to === me() ? `<button class="mini-btn" data-act="settle:${esc(x.from)}:${esc(x.to)}:${x.amount}">Settle</button>` : ""}</div>`).join("")}</div>` : ""}
    <div class="section-h"><h3>Shared activity</h3><button class="link" data-act="opening">+ Opening balance</button></div>
    ${activity.length ? `<div class="list">${activity.map((a) => a.k === "e" ? sharedRow(a.e) : settleRow(a.x)).join("")}</div>` : `<div class="card"><div class="empty"><div class="art">🧾</div><h4>Nothing split yet</h4><p>Tap <b>Split a spend</b>, or bring over what you owe each other from Splitwise with <b>Opening balance</b>.</p></div></div>`}`;
}
function myEffect(e) {
  const d = (Number(e.paidBy?.[me()]) || 0) - (Number(e.shares?.[me()]) || 0);
  if (Math.abs(d) < 0.5) return (e.members || []).includes(me()) ? `<span class="bal-zero">not involved in balance</span>` : `<span class="bal-zero">not involved</span>`;
  return d > 0 ? `<span class="bal-pos">you lent ${fmt(d)}</span>` : `<span class="bal-neg">you borrowed ${fmt(-d)}</span>`;
}
function sharedRow(e) {
  const c = CAT[e.cat] || CAT.other, m = MER[e.merchant];
  const payers = Object.keys(e.paidBy || {});
  const t = tripById(e.tripId);
  return `<button class="item" ${canEdit(e) ? `data-act="edit:${esc(e.id)}"` : ""}>
    <div class="ic" style="--c:${c.c}">${e.source === "opening" ? "↔️" : m ? m.e : c.e}</div>
    <div class="tx"><div class="t1">${esc(e.note) || (m ? esc(m.name) : c.name)}</div>
      <div class="t2">${payers.length === 1 ? esc(nameOf(payers[0])) + " paid" : payers.length + " paid"} ${fmt(e.amount)} · ${new Date(e.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}${t ? ` · ${esc(t.emoji)}` : ""}</div></div>
    <div style="text-align:right;font-size:13px">${myEffect(e)}</div></button>`;
}
function settleRow(x) {
  const mineRow = x.from === me() || x.to === me();
  return `<button class="item" ${mineRow ? `data-act="settle-edit:${esc(x.id)}"` : ""}>
    <div class="ic" style="--c:#34C759">✅</div>
    <div class="tx"><div class="t1">${esc(nameOf(x.from))} paid ${esc(x.to === me() ? "you" : nameOf(x.to))}</div>
      <div class="t2">${x.method === "cash" ? "Cash" : "UPI"} · ${new Date(x.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}${x.note ? " · " + esc(x.note) : ""}</div></div>
    <div class="amt num">${fmt(x.amount)}</div></button>`;
}

function openPerson(uid) {
  const splits = store.splitExpenses || [], setts = store.settlements || [];
  const v = between(pairwise(splits, setts), me(), uid);
  const p = prof(uid);
  const hist = [...splits.filter((e) => e.shares?.[uid] !== undefined || e.paidBy?.[uid] !== undefined).filter((e) => e.shares?.[me()] !== undefined || e.paidBy?.[me()] !== undefined).map((e) => ({ t: e.ts, h: sharedRow(e) })),
    ...setts.filter((x) => (x.from === uid && x.to === me()) || (x.from === me() && x.to === uid)).map((x) => ({ t: x.ts, h: settleRow(x) }))].sort((a, b) => b.t - a.t);
  openSheet(`${head(esc(p.name || "Friend"), "Done")}<div class="sh-body">
    <div class="profile" style="padding-top:8px">${avatar(uid, "lg")}
      <h2 style="margin-top:8px" class="${v > 0 ? "bal-pos" : v < 0 ? "bal-neg" : ""}">${Math.abs(v) < 1 ? "All settled up ✨" : v > 0 ? `Owes you ${fmt(v)}` : `You owe ${fmt(-v)}`}</h2>
      ${p.upi ? `<p>UPI: ${esc(p.upi)}</p>` : `<p>No UPI ID added yet</p>`}</div>
    ${Math.abs(v) >= 1 ? `<button class="btn primary" id="ps-settle">${v > 0 ? "Record a payment from " + esc(p.name || "them") : "Settle up"}</button>` : ""}
    ${v >= 1 ? `<a class="btn plain" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Hey ${p.name || ""}! Quick reminder from Kharcha 💸 you owe me ${fmt(v)}.${prof(me()).upi ? ` My UPI: ${prof(me()).upi}` : ""}`)}">💬 Remind on WhatsApp</a>` : ""}
    <div class="group-h">Between you two</div>
    ${hist.length ? `<div class="list" id="ps-list">${hist.map((x) => x.h).join("")}</div>` : `<p class="foot">Nothing shared yet.</p>`}
  </div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    const b = $("#ps-settle", sh);
    if (b) b.onclick = () => { closeSheet(); setTimeout(() => openSettle(v > 0 ? uid : me(), v > 0 ? me() : uid, Math.abs(v)), 320); };
    sh.addEventListener("click", (e) => routeInSheet(e));
  });
}
// Rows inside a sheet reuse the page's actions (edit a spend, edit a payment)
function routeInSheet(e) {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const [act, a1] = el.dataset.act.split(":");
  if (act === "edit") { const ex = findExp(a1); if (canEdit(ex)) { closeSheet(); setTimeout(() => openAdd(ex), 320); } }
  if (act === "settle-edit") { closeSheet(); setTimeout(() => openSettleEdit(a1), 320); }
}

function openSettle(from, to, amount = 0, tripId = "") {
  const others = members().filter((p) => p.uid !== me());
  if (!from || !to) { const first = others[0]?.uid; from = me(); to = first; }
  const st = { from, to, amount: amount ? Math.round(amount * 100) / 100 : "", method: "upi" };
  openSheet(`${head("Settle up")}<div class="sh-body" id="se-body"></div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    const body = $("#se-body", sh);
    const people = members();
    const paint = () => {
      const payee = prof(st.to);
      const amt = Number(st.amount) || 0;
      const links = payee.upi && amt > 0 ? upiLinks(payee.upi, payee.name, amt) : null;
      body.innerHTML = `
        <div class="se-flow">
          <label class="se-person">${avatar(st.from, "lg")}<select id="se-from" aria-label="Who paid">${people.map((p) => `<option value="${esc(p.uid)}" ${p.uid === st.from ? "selected" : ""}>${esc(nameOf(p.uid))}</option>`).join("")}</select></label>
          <span class="se-arrow">→</span>
          <label class="se-person">${avatar(st.to, "lg")}<select id="se-to" aria-label="Who got paid">${people.map((p) => `<option value="${esc(p.uid)}" ${p.uid === st.to ? "selected" : ""}>${esc(nameOf(p.uid))}</option>`).join("")}</select></label>
        </div>
        <label class="se-amt num">₹<input id="se-amt" inputmode="decimal" value="${st.amount}" placeholder="0" aria-label="Amount" /></label>
        <div class="seg" style="margin:14px 0">${[["upi", "UPI"], ["cash", "Cash"]].map(([k, l]) => `<button class="${st.method === k ? "on" : ""}" data-m="${k}">${l}</button>`).join("")}</div>
        ${st.method === "upi" && st.from === me() ? (links ? `<p class="scan-lead" style="margin:0 4px 10px">Pay ${esc(payee.name)} in your UPI app, then come back and record it.</p>
          <div class="upi-grid"><a class="btn plain" href="${links.gpay}">GPay</a><a class="btn plain" href="${links.phonepe}">PhonePe</a><a class="btn plain" href="${links.paytm}">Paytm</a><a class="btn plain" href="${links.any}">Other UPI</a></div>
          <button class="btn plain" id="se-copy">📋 Copy UPI ID · ${esc(payee.upi)}</button>`
          : `<p class="scan-lead" style="margin:0 4px 10px">${payee.upi ? "Enter an amount to get pay buttons." : `${esc(payee.name || "They")} hasn't added a UPI ID yet (Me → Edit profile).`}</p>`) : ""}
        <button class="btn primary" id="se-save" style="margin-top:12px" ${amt > 0 && st.from !== st.to ? "" : "disabled"}>${st.from === me() ? "I've paid · record it" : st.to === me() ? "Record payment received" : "Record this payment"}</button>`;
      $("#se-from", body).onchange = (e) => { st.from = e.target.value; paint(); };
      $("#se-to", body).onchange = (e) => { st.to = e.target.value; paint(); };
      $("#se-amt", body).oninput = (e) => { st.amount = e.target.value.replace(/[^\d.]/g, ""); const b = $("#se-save", body); b.disabled = !(Number(st.amount) > 0) || st.from === st.to; };
      $("#se-amt", body).onchange = () => paint();
      body.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { st.method = b.dataset.m; paint(); }));
      const cp = $("#se-copy", body);
      if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(payee.upi); toast("📋", "UPI ID copied"); } catch { toast("📋", payee.upi); } };
      $("#se-save", body).onclick = async () => {
        const a = Math.round((Number(st.amount) || 0) * 100) / 100;
        if (!(a > 0) || st.from === st.to) return;
        if (st.from !== me() && st.to !== me()) return toast("🙅", "Only the two people involved can record this");
        closeSheet();
        const sid = await store.add("settlements", { from: st.from, to: st.to, amount: a, ts: Date.now(), method: st.method, note: "", tripId });
        toast("✅", `${nameOf(st.from)} paid ${st.to === me() ? "you" : nameOf(st.to)} ${fmt(a)}`, { action: "Undo", onAction: () => { store.remove("settlements", sid); toast("↩️", "Payment removed"); } });
        celebrateSettle(st.from, st.to);
      };
    };
    paint();
  });
}
function openSettleEdit(id) {
  const x = (store.settlements || []).find((s) => s.id === id); if (!x) return;
  openSheet(`${head("Payment", "Done")}<div class="sh-body">
    <div class="profile"><div class="se-flow">${avatar(x.from, "lg")}<span class="se-arrow">→</span>${avatar(x.to, "lg")}</div>
    <h2 class="num" style="margin-top:10px">${fmt(x.amount)}</h2><p>${esc(nameOf(x.from))} paid ${esc(nameOf(x.to))} · ${x.method === "cash" ? "cash" : "UPI"} · ${new Date(x.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p></div>
    <button class="btn danger" id="sx-del">Delete this payment</button></div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    $("#sx-del", sh).onclick = async () => { if (!confirm("Delete this payment record? Balances will change back.")) return; closeSheet(); await store.remove("settlements", id); toast("🗑️", "Payment deleted"); };
  });
}

function openOpening() {
  const others = members().filter((p) => p.uid !== me());
  if (!others.length) return toast("👯", "Add friends first");
  const st = { who: others[0].uid, dir: "owes-me", amount: "" };
  openSheet(`${head("Opening balance", "Cancel", "Save")}<div class="sh-body">
    <p class="scan-lead">Bring over what you owe each other today (for example from Splitwise). It only changes balances, not anyone's spending.</p>
    <div class="fields">
      <div class="field"><span class="hint" style="width:70px">Friend</span><select id="ob-who" class="plain-select">${others.map((p) => `<option value="${esc(p.uid)}">${esc(p.emoji || "")} ${esc(p.name)}</option>`).join("")}</select></div>
      <div class="field"><span class="hint" style="width:70px">Who owes</span><div class="seg" style="flex:1"><button class="on" data-d="owes-me">They owe me</button><button data-d="i-owe">I owe them</button></div></div>
      <div class="field"><span class="hint" style="width:70px">Amount</span><span class="hint">₹</span><input id="ob-amt" inputmode="decimal" placeholder="0" /></div>
    </div></div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    sh.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { st.dir = b.dataset.d; sh.querySelectorAll("[data-d]").forEach((x) => x.classList.toggle("on", x === b)); }));
    sh.querySelector('[data-sheet="ok"]').onclick = async () => {
      const who = $("#ob-who", sh).value, a = Math.round((Number($("#ob-amt", sh).value.replace(/[^\d.]/g, "")) || 0) * 100) / 100;
      if (!(a > 0)) return toast("✏️", "Enter the amount");
      const creditor = st.dir === "owes-me" ? me() : who, debtor = st.dir === "owes-me" ? who : me();
      closeSheet();
      await store.addExpense({ amount: a, cat: "other", merchant: "", note: "Opening balance", ts: Date.now(), hidden: false, source: "opening", isSplit: true, members: [me(), who], paidBy: { [creditor]: a }, shares: { [debtor]: a }, method: "exact", splitInput: {} });
      toast("↔️", "Opening balance added");
    };
  });
}

/* ---------------------------- Trips ---------------------------- */
function tripStats(t) {
  const list = allExp().filter((e) => e.tripId === t.id && e.source !== "opening");
  const total = sum(list);
  const paid = {}, share = {};
  for (const e of list) {
    if (e.isSplit) { for (const [u, v] of Object.entries(e.paidBy || {})) paid[u] = (paid[u] || 0) + v; for (const [u, v] of Object.entries(e.shares || {})) share[u] = (share[u] || 0) + v; }
    else { paid[e.uid] = (paid[e.uid] || 0) + e.amount; share[e.uid] = (share[e.uid] || 0) + e.amount; }
  }
  const setts = (store.settlements || []).filter((x) => x.tripId === t.id);
  const plan = simplify(netBalances(list.filter((e) => e.isSplit), setts));
  return { list, total, paid, share, plan };
}
function tripDates(t) {
  const f = (d) => (d ? new Date(d + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "");
  return t.start ? `${f(t.start)}${t.end ? " – " + f(t.end) : " onwards"}` : "No dates";
}
function tripCard(t) {
  const { total } = tripStats(t);
  const live = activeTrip()?.id === t.id;
  const pct = t.budget ? Math.min(100, (total / t.budget) * 100) : 0;
  return `<button class="trip-card ${live ? "live" : ""}" data-act="trip:${esc(t.id)}">
    <div class="trip-emo">${esc(t.emoji || "🧳")}</div>
    <div class="tx"><div class="t1">${esc(t.name)} ${live ? `<span class="badge good">Now</span>` : ""}</div>
      <div class="t2">${tripDates(t)} · ${(t.members || []).length} people</div>
      ${t.budget ? `<div class="trip-bar"><i style="width:${pct}%;${total > t.budget ? "background:var(--red)" : ""}"></i></div>` : ""}
    </div>
    <div style="text-align:right"><div class="amt num">${fmtK(total)}</div>${t.budget ? `<div class="t2">of ${fmtK(t.budget)}</div>` : ""}</div>
  </button>`;
}
function tripsHTML() {
  const ts = myTrips();
  const open = ts.filter((t) => !t.archived), done = ts.filter((t) => t.archived);
  return `<button class="btn primary" data-act="trip-new">＋ New trip</button>
    ${open.length ? `<div class="section-h"><h3>Trips</h3></div><div class="trip-list">${open.map(tripCard).join("")}</div>` : `<div class="card" style="margin-top:14px"><div class="empty"><div class="art">🧳</div><h4>No trips yet</h4><p>Create one before you leave. Spends logged during the trip dates are tagged to it automatically, with trip totals and who-owes-whom.</p></div></div>`}
    ${done.length ? `<div class="section-h"><h3>Past trips</h3></div><div class="trip-list">${done.map(tripCard).join("")}</div>` : ""}`;
}
const TRIP_EMOJI = ["🏔️", "🏖️", "🏞️", "🏕️", "✈️", "🚗", "🚆", "🎉", "🍻", "🏝️", "🗺️", "🧳"];
function openTripForm(t) {
  const ms = members();
  const st = { name: t?.name || "", emoji: t?.emoji || "🏔️", members: t?.members || ms.map((p) => p.uid), start: t?.start || isoDay(Date.now()), end: t?.end || "", budget: t?.budget || "" };
  openSheet(`${head(t ? "Edit trip" : "New trip", "Cancel", "Save")}<div class="sh-body" id="tf"></div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    const body = $("#tf", sh);
    const paint = () => {
      body.innerHTML = `<div class="trip-hero">${esc(st.emoji)}</div>
        <div class="emojis" style="grid-template-columns:repeat(6,1fr);margin-bottom:14px">${TRIP_EMOJI.map((e) => `<button type="button" data-e="${e}" class="${e === st.emoji ? "on" : ""}">${e}</button>`).join("")}</div>
        <div class="fields">
          <div class="field"><input id="tf-name" type="text" maxlength="40" placeholder="Trip name, e.g. Kashmir 2027" value="${esc(st.name)}" /></div>
          <div class="field"><span class="hint" style="width:60px">From</span><input id="tf-start" type="date" value="${esc(st.start)}" class="plain-date" /></div>
          <div class="field"><span class="hint" style="width:60px">To</span><input id="tf-end" type="date" value="${esc(st.end)}" class="plain-date" /></div>
          <div class="field"><span class="hint" style="width:60px">Budget</span><span class="hint">₹</span><input id="tf-budget" inputmode="numeric" placeholder="optional, whole trip" value="${esc(st.budget)}" /></div>
        </div>
        <div class="group-h">Who's going</div>
        <div class="who-chips">${ms.map((p) => `<button type="button" class="who ${st.members.includes(p.uid) ? "on" : ""}" data-u="${esc(p.uid)}">${avatar(p.uid, "sm")}<span>${esc(nameOf(p.uid))}</span></button>`).join("")}</div>
        ${t ? `<button class="btn plain" id="tf-arch" style="margin-top:18px">${t.archived ? "Move back to trips" : "Mark trip as done"}</button>${t.createdBy === me() ? `<button class="btn danger" id="tf-del">Delete trip</button>` : ""}` : ""}`;
      const keep = () => { st.name = $("#tf-name", body).value; st.start = $("#tf-start", body).value; st.end = $("#tf-end", body).value; st.budget = $("#tf-budget", body).value; };
      body.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => { keep(); st.emoji = b.dataset.e; paint(); }));
      body.querySelectorAll("[data-u]").forEach((b) => (b.onclick = () => { keep(); const u = b.dataset.u; if (u === me()) return; st.members = st.members.includes(u) ? st.members.filter((x) => x !== u) : [...st.members, u]; paint(); }));
      const arch = $("#tf-arch", body); if (arch) arch.onclick = async () => { closeSheet(); await store.update("trips", t.id, { archived: !t.archived }); };
      const del = $("#tf-del", body); if (del) del.onclick = async () => { if (!confirm(`Delete "${t.name}"? Its spends stay, just untagged.`)) return; closeSheet(); await store.remove("trips", t.id); toast("🗑️", "Trip deleted"); };
      sh.querySelector('[data-sheet="ok"]').onclick = async () => {
        keep();
        if (!st.name.trim()) return toast("✏️", "Give the trip a name");
        if (st.end && st.start && st.end < st.start) return toast("📅", "End date is before the start");
        const data = { name: st.name.trim(), emoji: st.emoji, members: [...new Set([me(), ...st.members])], start: st.start, end: st.end, budget: Number(String(st.budget).replace(/[^\d.]/g, "")) || 0, archived: t?.archived || false };
        closeSheet();
        if (t) { await store.update("trips", t.id, data); toast(st.emoji, "Trip updated"); }
        else { await store.add("trips", data); toast(st.emoji, `${data.name} created`); }
      };
    };
    paint();
  });
}
function openTrip(id) {
  const t = tripById(id); if (!t) return;
  const { list, total, paid, share, plan } = tripStats(t);
  const days = t.start ? Math.max(1, Math.round(((t.end ? new Date(t.end) : new Date()) - new Date(t.start)) / DAY) + 1) : 1;
  const cats = byCat(list.map((e) => ({ ...e })), me());
  openSheet(`${head(`${esc(t.emoji)} ${esc(t.name)}`, "Done", "Edit")}<div class="sh-body">
    <div class="trip-top"><div><div class="num big-n">${fmt(total)}</div><div class="t2">${tripDates(t)} · about ${fmt(Math.round(total / days))}/day</div></div>
      ${t.budget ? `<div class="badge ${total > t.budget ? "bad" : "good"}" style="font-size:13px">${total > t.budget ? "Over by " + fmtK(total - t.budget) : fmtK(t.budget - total) + " left"}</div>` : ""}</div>
    ${t.budget ? `<div class="trip-bar big"><i style="width:${Math.min(100, (total / t.budget) * 100)}%;${total > t.budget ? "background:var(--red)" : ""}"></i></div>` : ""}
    <button class="btn primary" id="tr-add" style="margin-top:14px">＋ Add a trip spend</button>
    <div class="group-h">Who paid, who owes</div>
    <div class="list">${(t.members || []).map((u) => `<div class="mate">${avatar(u, "sm")}<div class="tx"><div class="t1" style="font-size:15px">${esc(nameOf(u))}</div><div class="t2">paid ${fmt(paid[u] || 0)} · share ${fmt(share[u] || 0)}</div></div></div>`).join("")}</div>
    ${plan.length ? `<div class="group-h">To settle this trip</div><div class="card pad plan">${plan.map((x) => `<div class="plan-row">${avatar(x.from, "sm")}<span class="plan-arrow">→</span>${avatar(x.to, "sm")}<span class="tx"><b>${esc(nameOf(x.from))}</b> pays <b>${esc(x.to === me() ? "you" : nameOf(x.to))}</b></span><b class="num">${fmt(x.amount)}</b>${x.from === me() || x.to === me() ? `<button class="mini-btn" data-settle="${esc(x.from)}|${esc(x.to)}|${x.amount}">Settle</button>` : ""}</div>`).join("")}</div>` : list.length ? `<p class="foot">Everyone's square on this trip ✨</p>` : ""}
    ${cats.length ? `<div class="group-h">Where it went</div><div class="card pad"><div class="hbar">${cats.slice(0, 6).map((c) => `<div class="r"><span style="font-size:20px;text-align:center">${c.e}</span><div><div style="font-size:13px;margin-bottom:4px"><b style="font-weight:600">${c.name}</b></div><div class="track"><i style="width:${(c.total / cats[0].total) * 100}%;background:${c.c}"></i></div></div><span class="val num">${fmtK(c.total)}</span></div>`).join("")}</div></div>` : ""}
    <div class="group-h">Spends</div>
    ${list.length ? `<div class="list" id="tr-list">${list.map((e) => e.isSplit ? sharedRow(e) : itemHTML(e, canEdit(e))).join("")}</div>` : `<p class="foot">No spends yet. Anything you log between the trip dates is added automatically.</p>`}
  </div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    sh.querySelector('[data-sheet="ok"]').onclick = () => { closeSheet(); setTimeout(() => openTripForm(t), 320); };
    $("#tr-add", sh).onclick = () => { closeSheet(); setTimeout(() => openAdd(null, { tripId: t.id, split: true }), 320); };
    sh.querySelectorAll("[data-settle]").forEach((b) => (b.onclick = () => { const [f, to, a] = b.dataset.settle.split("|"); closeSheet(); setTimeout(() => openSettle(f, to, Number(a), t.id), 320); }));
    sh.addEventListener("click", (e) => routeInSheet(e));
  });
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
    list = inRange(forUser(got, who), a, b);
    prev = inRange(forUser(got, who), pa, a);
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
  const segs = cats.map((c) => { const len = (c.total / total) * C; const gap = cats.length > 1 ? Math.min(2, len / 3) : 0; const s = `<circle cx="75" cy="75" r="${R}" fill="none" stroke="${c.c}" stroke-width="22" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-acc}" data-act="drill:cat:${c.id}" class="tap" />`; acc += len; return s; }).join("");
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
  const watch = priceWatch(who);
  S.drill = { who, list, label: monthName(a), a };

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
      <div class="legend">${cats.slice(0, 6).map((c) => `<div class="tap" data-act="drill:cat:${c.id}"><i style="background:${c.c}"></i><span>${c.e} ${c.name}</span><b class="num">${fmtK(c.total)}</b></div>`).join("")}${cats.length > 6 ? `<div><i style="background:var(--fill2)"></i><span>+${cats.length - 6} more</span><b class="num">${fmtK(sum(cats.slice(6).map((c) => ({ amount: c.total }))))}</b></div>` : ""}</div>
    </div></div>
    ${mers.length ? `<div class="section-h"><h3>By app</h3><span style="color:var(--sub);font-size:13px">${mers.length} app${mers.length > 1 ? "s" : ""}</span></div>
    <div class="card pad"><div class="hbar">${mers.slice(0, 8).map((m) => `<div class="r tap" data-act="drill:app:${esc(m.id)}"><span style="font-size:20px;text-align:center">${m.e}</span>
      <div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><b style="font-weight:600">${esc(m.name)}</b><span style="color:var(--sub)">${m.n}×</span></div><div class="track"><i style="width:${(m.total / merMax) * 100}%;background:${m.c}"></i></div></div>
      <span class="val num">${fmtK(m.total)}</span></div>`).join("")}</div></div>` : ""}
    ${groups.length ? `<div class="section-h"><h3>Grocery basket</h3><span style="color:var(--sub);font-size:13px" class="num">${fmtK(grpTotal)} itemised</span></div>
    <div class="card pad"><div class="hbar">${groups.map((g) => `<div class="r tap" data-act="drill:grp:${g.id}"><span style="font-size:20px;text-align:center">${g.e}</span>
      <div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><b style="font-weight:600">${g.name}</b><span style="color:var(--sub)">${Math.round((g.total / grpTotal) * 100)}%</span></div><div class="track"><i style="width:${(g.total / grpMax) * 100}%;background:${g.c}"></i></div></div>
      <span class="val num">${fmtK(Math.round(g.total))}</span></div>`).join("")}</div>
      ${topItems.length ? `<div class="group-h" style="margin:18px 0 8px">Bought most often</div>
      <div class="chips-wrap">${topItems.map((i) => `<span class="ichip"><span>${i.g.e}</span>${esc(i.n)}<small>${i.times}×</small></span>`).join("")}</div>` : ""}
    </div>` : ""}
    ${watch.rows.length ? `<div class="section-h"><h3>Price watch</h3><span style="color:var(--sub);font-size:13px">from scanned orders</span></div>
    <div class="card pad">${watch.rows.map((r) => `<div class="price-row"><span style="font-size:20px">${r.g.e}</span>
      <div style="min-width:0"><div class="n">${esc(r.n)} ${r.q ? `<small style="color:var(--sub);font-weight:400">${esc(r.q)}</small>` : ""}</div>
      <div class="s">bought ${r.times}×${r.every ? ` · about every ${r.every} days` : ""}${r.cheapest ? ` · cheapest on ${esc(r.cheapest)}` : ""}</div></div>
      <div><div class="v num">${fmt(r.last)}</div>${r.delta ? `<div class="d ${r.delta > 0 ? "up" : "down"}">${r.delta > 0 ? "↑" : "↓"} ${fmt(Math.abs(r.delta))}</div>` : `<div class="d" style="color:var(--sub)">same</div>`}</div></div>`).join("")}</div>`
    : watch.hasItems ? `<div class="section-h"><h3>Price watch</h3></div><div class="card pad" style="color:var(--sub);font-size:14px">📈 Price changes show up here once you've scanned the same item twice.</div>` : ""}
    <div class="section-h"><h3>Day by day</h3><span style="color:var(--sub);font-size:13px">${byDay.slice(0, isCur ? todayIdx + 1 : dim).filter((v) => v === 0).length} no-spend days 🌱</span></div>
    <div class="card pad">${calendarHTML(a, byDay, mx, todayIdx, avg)}</div>
    <div class="section-h"><h3>Highlights</h3></div>
    <div class="tiles" style="margin-top:0">
      <div class="tile"><div class="k">💥 Biggest</div><div class="v num">${fmtK(biggest.amount)}</div><div class="s">${catFor(biggest).e} ${esc(catFor(biggest).id === "private" ? "Private" : biggest.note || catFor(biggest).name)}</div></div>
      <div class="tile"><div class="k">📅 Busiest day</div><div class="v num">${fmtK(byDay[busiest])}</div><div class="s">${new Date(a + busiest * DAY + 12 * 36e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</div></div>
      <div class="tile"><div class="k">🔁 Most often</div><div class="v">${freq.e} ${freq.name}</div><div class="s">${freq.n} times</div></div>
      <div class="tile"><div class="k">🎉 Weekends</div><div class="v num">${wkendShare}%</div><div class="s">of spending on Sat–Sun</div></div>
    </div>
  `);
}
// Price history per grocery item (same name + pack size), from every scanned order involving this person
function priceWatch(who) {
  const orders = allExp().filter((e) => Array.isArray(e.items) && e.items.length && !(e.hidden && e.uid !== me()) && (e.uid === who || (e.isSplit && (e.members || []).includes(who))));
  const map = {};
  for (const e of orders) for (const it of e.items) {
    if (!(Number(it.p) > 0) || it.g === "other") continue;
    const key = `${String(it.n).toLowerCase().replace(/[^a-z0-9 ]/g, "").trim()}|${String(it.q || "").toLowerCase().replace(/\s+/g, "")}`;
    (map[key] ||= { n: it.n, q: it.q, g: GRP[it.g] || GRP.other, buys: [] }).buys.push({ ts: e.ts, p: Number(it.p), m: MER[e.merchant]?.name || "" });
  }
  const rows = Object.values(map).filter((x) => x.buys.length >= 2).map((x) => {
    const b = x.buys.sort((a, c) => a.ts - c.ts);
    const gaps = b.slice(1).map((y, i) => (y.ts - b[i].ts) / DAY);
    const byApp = {};
    for (const y of b) if (y.m) (byApp[y.m] ||= []).push(y.p);
    const apps = Object.entries(byApp).map(([m, ps]) => [m, ps.reduce((a, c) => a + c, 0) / ps.length]).sort((a, c) => a[1] - c[1]);
    return { n: x.n, q: x.q, g: x.g, times: b.length, last: b[b.length - 1].p, delta: Math.round((b[b.length - 1].p - b[0].p) * 100) / 100, every: gaps.length ? Math.max(1, Math.round(gaps.reduce((a, c) => a + c, 0) / gaps.length)) : 0, cheapest: apps.length > 1 && apps[0][1] < apps[apps.length - 1][1] ? apps[0][0] : "" };
  }).sort((a, c) => Math.abs(c.delta) - Math.abs(a.delta) || c.times - a.times).slice(0, 8);
  return { rows, hasItems: orders.length > 0 };
}

function calendarHTML(a, byDay, mx, todayIdx, avg) {
  const first = new Date(a), lead = (first.getDay() + 6) % 7;
  const cells = [...Array(lead).fill(null), ...byDay.map((v, i) => ({ v, i }))];
  return `<div class="cal-head">${["M", "T", "W", "T", "F", "S", "S"].map((d) => `<span>${d}</span>`).join("")}</div>
    <div class="cal">${cells.map((c) => {
      if (!c) return `<span class="cal-x"></span>`;
      const future = todayIdx >= 0 && c.i > todayIdx;
      const lvl = c.v === 0 ? 0 : Math.max(0.18, Math.min(1, c.v / mx));
      const hot = c.v > avg * 1.8 && c.v > 0;
      return `<button class="cal-d ${future ? "fut" : c.v === 0 ? "zero" : ""} ${c.i === todayIdx ? "today" : ""} ${hot ? "hot" : ""}" ${future ? "disabled" : `data-act="drill:day:${c.i}"`} style="--l:${lvl}"><b>${c.i + 1}</b>${c.v ? `<small class="num">${fmtK(Math.round(c.v)).replace("₹", "")}</small>` : future ? "" : "<small>🌱</small>"}</button>`;
    }).join("")}</div>
    <div class="cal-key"><span><i style="--l:0" class="zero"></i>no spend</span><span><i style="--l:.35"></i>light</span><span><i style="--l:1"></i>heavy</span><span>avg <b class="num">${fmtK(Math.round(avg))}</b>/day</span></div>`;
}

function openDrill(title, list, opts = {}) {
  const total = sum(list);
  openSheet(`${head(esc(title), "Done")}<div class="sh-body">
    <div class="drill-top"><b class="num">${fmt(total)}</b><span>${list.length} spend${list.length === 1 ? "" : "s"}${opts.sub ? " · " + esc(opts.sub) : ""}</span></div>
    ${opts.extra || ""}
    ${list.length ? groupedList(list, true) : `<p class="foot">Nothing here.</p>`}
  </div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    sh.addEventListener("click", (e) => routeInSheet(e));
  });
}
function drill(type, val) {
  const d = S.drill; if (!d) return;
  const who = d.who, whoName = who === me() ? "" : ` · ${prof(who).name}`;
  const editable = (e) => canEdit(findExp(e.id));
  if (type === "cat") { const c = CAT[val] || PRIVATE; return openDrill(`${c.e} ${c.name}${whoName}`, d.list.filter((e) => catFor(e).id === val), { sub: d.label }); }
  if (type === "app") { const m = MER[val]; return openDrill(`${m?.e || "🏷️"} ${m?.name || val}${whoName}`, d.list.filter((e) => merFor(e)?.id === val), { sub: d.label }); }
  if (type === "day") { const t = d.a + Number(val) * DAY + 12 * 36e5; const dl = d.list.filter((e) => new Date(e.ts).getDate() === Number(val) + 1); if (!dl.length) return toast("🌱", `No spends on ${new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} — nice`); return openDrill(new Date(t).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) + whoName, d.list.filter((e) => new Date(e.ts).getDate() === Number(val) + 1)); }
  if (type === "grp") {
    const g = GRP[val] || GRP.other;
    const orders = d.list.filter((e) => Array.isArray(e.items) && e.items.some((i) => (GRP[i.g] ? i.g : "other") === val));
    const lines = orders.flatMap((e) => e.items.filter((i) => (GRP[i.g] ? i.g : "other") === val).map((i) => ({ ...i, ts: e.ts, m: MER[e.merchant]?.name || "" }))).sort((x, y) => y.ts - x.ts);
    const extra = `<div class="card pad" style="margin-bottom:6px">${lines.map((i) => `<div class="price-row"><span style="font-size:18px">${g.e}</span><div style="min-width:0"><div class="n">${esc(i.n)} ${i.q ? `<small style="color:var(--sub);font-weight:400">${esc(i.q)}</small>` : ""}</div><div class="s">${new Date(i.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}${i.m ? " · " + esc(i.m) : ""}</div></div><div class="v num">${fmt(i.p)}</div></div>`).join("")}</div><div class="group-h">Orders</div>`;
    void editable;
    return openDrill(`${g.e} ${g.name}${whoName}`, orders, { sub: d.label, extra });
  }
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
      <button class="setrow" data-act="categories"><span class="ic" style="background:#30B0C7">🏷️</span><span class="t">Categories</span><span class="v">${CATS.filter((c) => c.custom).length || ""}</span><span class="chev">›</span></button>
      <button class="setrow" data-act="recurring"><span class="ic" style="background:#5E5CE6">🔁</span><span class="t">Recurring bills</span><span class="v">${(store.recurring || []).filter((r) => r.active).length || ""}</span><span class="chev">›</span></button>
      <button class="setrow" data-act="shortcut"><span class="ic" style="background:#FF9500">⚡</span><span class="t">Siri & Action Button</span><span class="chev">›</span></button>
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
function openAdd(existing, pre = {}) {
  const squad = members().map((p) => p.uid);
  const items = Array.isArray(existing?.items) ? existing.items : [];
  const st = {
    amt: existing ? String(existing.amount) : pre.amt ? String(pre.amt).replace(/[^\d.]/g, "").slice(0, 10) : "",
    cat: existing?.cat || (CAT[pre.cat] ? pre.cat : pre.merchant && MER[pre.merchant] ? MER[pre.merchant].cat : S.lastCat),
    merchant: existing?.merchant || (MER[pre.merchant] ? pre.merchant : ""),
    note: existing?.note || pre.note || "",
    day: existing ? sod(existing.ts) : sod(Date.now()),
    hidden: !!existing?.hidden,
    tripId: existing ? existing.tripId || "" : pre.tripId ?? activeTrip()?.id ?? "",
    repeat: !!pre.repeat,
  };
  const tripMembers = () => tripById(st.tripId)?.members?.filter((u) => squad.includes(u)) || squad;
  const sp = existing?.isSplit
    ? { on: true, multi: Object.keys(existing.paidBy || {}).length > 1, payer: Object.keys(existing.paidBy || {})[0] || me(), payers: { ...(existing.paidBy || {}) },
        members: Object.keys(existing.shares || {}),
        method: existing.method || "equal", input: { ...(existing.splitInput || {}) }, assign: { ...(existing.splitInput?.assign || {}) } }
    : { on: !!pre.split, multi: false, payer: me(), payers: {}, members: tripMembers(), method: "equal", input: {}, assign: {} };
  if (sp.method === "items" && !items.length) sp.method = "equal";
  const today = sod(Date.now());
  const recentM = [...new Set(of(me()).map((x) => x.merchant).filter((x) => MER[x]))].slice(0, 8);
  const mOrder = [...recentM, ...MERCHANTS.map((m) => m.id).filter((id) => !recentM.includes(id))];
  const trips = myTrips().filter((t) => !t.archived || t.id === st.tripId);
  const isOpening = existing?.source === "opening";
  const inner = `${head(existing ? (existing.isSplit ? "Edit split" : "Edit spend") : "New spend", "Cancel", existing ? "" : "✨ Scan")}
    <div class="sh-body">
      ${!existing && !pre.amt && usualSpends().length ? `<div class="usual-h">Tap to log again</div><div class="hscroll usual" id="ad-usual">${usualSpends().map((u) => `<button type="button" class="uchip" data-u="${esc(u.id)}"><span>${esc(usualLabel(u))}</span><b class="num">${fmtK(u.amount)}</b></button>`).join("")}</div>` : ""}
      <div class="amount"><div class="v num" id="ad-amt"></div></div>
      <div class="hscroll mchips" id="ad-mer">${mOrder.map((id) => { const m = MER[id]; return `<button type="button" class="mchip" data-m="${m.id}" style="--c:${CAT[m.cat].c}"><span>${m.e}</span>${esc(m.name)}</button>`; }).join("")}</div>
      <div class="cats" id="ad-cats"></div>
      <div id="ad-newcat"></div>
      <div class="fields">
        <div class="field"><span style="font-size:20px">📝</span><input id="ad-note" type="text" maxlength="60" placeholder="What was it? (optional)" value="${esc(st.note)}" enterkeyhint="done" /></div>
        <div class="field"><span style="font-size:20px">🗓️</span><span class="hint">When</span>
          <div class="daypills" id="ad-day">
            <button type="button" class="pill" data-day="${today}">Today</button>
            <button type="button" class="pill" data-day="${today - DAY}">Yesterday</button>
            <label class="pill" id="ad-pick"><span>Pick</span><input type="date" id="ad-date" max="${isoDay(today)}" /></label>
          </div></div>
        ${squad.length > 1 && !isOpening ? `<button type="button" class="field field-btn" id="ad-split-btn"><span style="font-size:20px">👥</span><span class="ft">Split</span><span class="hint" id="ad-split-sum"></span><span class="chev">›</span></button>` : ""}
        ${trips.length ? `<div class="field"><span style="font-size:20px">🧳</span><span class="ft">Trip</span><select id="ad-trip" class="plain-select">${`<option value="">None</option>` + trips.map((t) => `<option value="${esc(t.id)}" ${t.id === st.tripId ? "selected" : ""}>${esc(t.emoji)} ${esc(t.name)}</option>`).join("")}</select></div>` : ""}
        ${!existing ? `<div class="field" id="ad-repeat-row"><span style="font-size:20px">🔁</span><label for="ad-repeat" style="flex:1;font-size:16px">Repeat every month</label><span class="switch"><input type="checkbox" id="ad-repeat" ${st.repeat ? "checked" : ""}/><i></i></span></div>` : ""}
        <div class="field" id="ad-hide-row"><span style="font-size:20px">🙈</span><label for="ad-hide" style="flex:1;font-size:16px">Hide details from squad</label><span class="switch"><input type="checkbox" id="ad-hide" ${st.hidden ? "checked" : ""}/><i></i></span></div>
      </div>
      <div id="ad-split" class="split-panel" hidden></div>
      <div class="keypad" id="ad-keys">${["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((k) => `<button type="button" class="key" data-k="${k}" aria-label="${k === "⌫" ? "Delete" : k}">${k}</button>`).join("")}</div>
      ${existing ? `<button type="button" class="btn plain" id="ad-chat" style="margin-top:12px">💬 Comments${commentCount(existing.id) ? ` (${commentCount(existing.id)})` : ""}</button>` : ""}
      <div class="${existing ? "row-btns" : ""}" style="margin-top:12px">
        ${existing ? `<button class="btn danger" id="ad-del" aria-label="Delete">${svg("trash", 2)}</button>` : ""}
        <button class="btn primary" id="ad-save">${existing ? "Save changes" : "Add spend"}</button>
      </div>
    </div>`;
  openSheet(inner, (sh) => {
    const amtEl = $("#ad-amt", sh);
    const shake = () => { amtEl.classList.remove("shake"); void amtEl.offsetWidth; amtEl.classList.add("shake"); navigator.vibrate?.(30); };
    const calc = () => {
      const amount = Number(st.amt) || 0;
      const res = computeShares(amount, sp.method, sp.members, sp.method === "items" ? { assign: sp.assign } : sp.input, items);
      const paid = sp.multi ? computePaid(amount, sp.payers) : computePaid(amount, { [sp.payer]: 1 });
      return { amount, res, paid };
    };
    const paintAmt = () => {
      const [i, d] = st.amt.split(".");
      const ip = i ? Number(i).toLocaleString("en-IN") : "0";
      amtEl.classList.toggle("zero", !st.amt);
      amtEl.innerHTML = `<span class="cur">₹</span>${ip}${d !== undefined ? "." + d : ""}<span class="caret"></span>`;
      $("#ad-save", sh).disabled = !(Number(st.amt) > 0);
      if (sp.on) updateSplitNumbers();
    };
    const renderCats = () => { $("#ad-cats", sh).innerHTML = CATS.map((c) => `<button type="button" class="cat" data-cat="${esc(c.id)}" style="--c:${c.c}"><span class="e">${esc(c.e)}</span>${esc(c.name)}</button>`).join("") + `<button type="button" class="cat cat-new" data-newcat="1" style="--c:#8E8E93"><span class="e">＋</span>New</button>`; };
    renderCats();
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

    /* ---- split panel ---- */
    const panel = $("#ad-split", sh);
    const splitSummary = () => {
      if (!sp.on) return "Just me";
      const n = sp.members.length;
      const payer = sp.multi ? "Several paid" : `${sp.payer === me() ? "You" : esc(prof(sp.payer).name)} paid`;
      const how = { equal: "equally", exact: "by amounts", percent: "by %", shares: "by shares", items: "by items" }[sp.method];
      return `${payer} · ${how} · ${n} ${n === 1 ? "person" : "people"}`;
    };
    function updateSplitNumbers() {
      if (!sp.on) return;
      const { amount, res, paid } = calc();
      panel.querySelectorAll("[data-share]").forEach((el) => { el.textContent = fmt(res.shares[el.dataset.share] || 0); });
      const s = $("#sp-sum", panel);
      let msg = "", ok = res.ok && paid.ok && amount > 0;
      if (!amount) msg = "Enter the amount first";
      else if (!paid.ok) msg = `Who paid: ${fmt(Math.abs(paid.left))} ${paid.left > 0 ? "left to assign" : "too much"}`;
      else if (!res.ok) msg = sp.method === "percent" ? `${Math.abs(res.left)}% ${res.left > 0 ? "left" : "too much"}` : sp.method === "shares" ? "Give at least one share" : `${fmt(Math.abs(res.left))} ${res.left > 0 ? "left to split" : "too much"}`;
      else msg = `✓ Adds up${res.shares[me()] ? ` · your share ${fmt(res.shares[me()])}` : ""}`;
      if (s) { s.textContent = msg; s.classList.toggle("ok", ok); }
      const sum = $("#ad-split-sum", sh); if (sum) sum.innerHTML = splitSummary();
    }
    function paintSplit() {
      const sumEl = $("#ad-split-sum", sh); if (sumEl) sumEl.innerHTML = splitSummary();
      $("#ad-hide-row", sh).hidden = sp.on;
      const rep = $("#ad-repeat-row", sh); if (rep) rep.hidden = sp.on;
      panel.hidden = !sp.on;
      if (!sp.on) { panel.innerHTML = ""; return; }
      const chip = (u, on, attr) => `<button type="button" class="who ${on ? "on" : ""}" ${attr}="${esc(u)}">${avatar(u, "sm")}<span>${esc(nameOf(u))}</span></button>`;
      const methods = [["equal", "="], ["exact", "₹"], ["percent", "%"], ["shares", "÷ Shares"], ...(items.length ? [["items", "🧾 Items"]] : [])];
      const row = (u) => {
        let ctl = "";
        if (sp.method === "exact") ctl = `<input class="sp-in num" data-in="${esc(u)}" inputmode="decimal" placeholder="0" value="${sp.input[u] ?? ""}" aria-label="Amount for ${esc(nameOf(u))}" />`;
        else if (sp.method === "percent") ctl = `<span class="sp-pct"><input class="sp-in num" data-in="${esc(u)}" inputmode="decimal" placeholder="0" value="${sp.input[u] ?? ""}" aria-label="Percent for ${esc(nameOf(u))}" />%</span>`;
        else if (sp.method === "shares") ctl = `<span class="stepper"><button type="button" data-step="${esc(u)}" data-d="-1">−</button><b>${sp.input[u] ?? 1}</b><button type="button" data-step="${esc(u)}" data-d="1">+</button></span>`;
        return `<div class="sp-row">${avatar(u, "sm")}<span class="tx">${esc(nameOf(u))}</span>${ctl}<span class="sp-share num" data-share="${esc(u)}"></span></div>`;
      };
      panel.innerHTML = `
        <div class="sp-h">Paid by</div>
        <div class="who-chips">${squad.map((u) => chip(u, !sp.multi && sp.payer === u, "data-payer")).join("")}<button type="button" class="who ${sp.multi ? "on" : ""}" data-multi="1"><span class="av sm" style="--c:#8E8E93">👥</span><span>Several</span></button></div>
        ${sp.multi ? `<div class="sp-rows">${squad.map((u) => `<div class="sp-row">${avatar(u, "sm")}<span class="tx">${esc(nameOf(u))} paid</span><input class="sp-in num" data-paid="${esc(u)}" inputmode="decimal" placeholder="0" value="${sp.payers[u] ?? ""}" aria-label="${esc(nameOf(u))} paid" /></div>`).join("")}</div>` : ""}
        <div class="sp-h">Split between</div>
        <div class="who-chips">${squad.map((u) => chip(u, sp.members.includes(u), "data-mem")).join("")}</div>
        <div class="seg sp-seg">${methods.map(([k, l]) => `<button type="button" class="${sp.method === k ? "on" : ""}" data-method="${k}">${l}</button>`).join("")}</div>
        <div class="sp-rows">${sp.members.map(row).join("")}</div>
        ${sp.method === "items" ? `<div class="sp-h">Who had what <span class="hint" style="font-size:12px">tap faces · fees split in proportion</span></div>
          <div class="sp-items">${items.map((it, i) => { const who = sp.assign[i] || sp.members; return `<div class="sp-item"><span class="tx">${GRP[it.g]?.e || "🧺"} ${esc(it.n)} <small class="num">${fmt(it.p)}</small></span><span class="mini-avs">${sp.members.map((u) => `<button type="button" class="mini-av ${who.includes(u) ? "on" : ""}" data-it="${i}" data-u="${esc(u)}" aria-label="${esc(nameOf(u))}">${esc(prof(u).emoji || "🙂")}</button>`).join("")}</span></div>`; }).join("")}</div>` : ""}
        <div class="sp-sum" id="sp-sum"></div>
        <button type="button" class="btn plain" id="sp-off" style="margin-top:8px">Don't split</button>`;
      updateSplitNumbers();
    }
    panel.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.payer) { sp.multi = false; sp.payer = t.dataset.payer; }
      else if (t.dataset.multi) { sp.multi = !sp.multi; if (sp.multi && !Object.keys(sp.payers).length) sp.payers = { [sp.payer]: Number(st.amt) || 0 }; }
      else if (t.dataset.mem) { const u = t.dataset.mem; sp.members = sp.members.includes(u) ? sp.members.filter((x) => x !== u) : [...sp.members, u]; for (const k in sp.assign) sp.assign[k] = sp.assign[k].filter((x) => sp.members.includes(x)); }
      else if (t.dataset.method) { sp.method = t.dataset.method; if (sp.method === "percent" && !Object.keys(sp.input).length) { const n = sp.members.length; sp.members.forEach((u) => (sp.input[u] = Math.round((100 / n) * 100) / 100)); } }
      else if (t.dataset.step) { const u = t.dataset.step; sp.input[u] = Math.max(0, (Number(sp.input[u] ?? 1) || 0) + Number(t.dataset.d)); }
      else if (t.dataset.it !== undefined) { const i = t.dataset.it, u = t.dataset.u; const cur = sp.assign[i] || [...sp.members]; const next = cur.includes(u) ? cur.filter((x) => x !== u) : [...cur, u]; sp.assign[i] = next.length ? next : cur; }
      else if (t.id === "sp-off") { sp.on = false; }
      else return;
      paintSplit();
    });
    panel.addEventListener("input", (e) => {
      const t = e.target;
      const v = t.value.replace(/[^\d.]/g, "");
      if (t.dataset.in) sp.input[t.dataset.in] = v;
      if (t.dataset.paid) sp.payers[t.dataset.paid] = v;
      updateSplitNumbers();
    });
    const sbtn = $("#ad-split-btn", sh);
    if (sbtn) sbtn.onclick = () => { sp.on = !sp.on; if (sp.on && !sp.members.length) sp.members = tripMembers(); paintSplit(); if (sp.on) setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "start" }), 50); };
    const usual = $("#ad-usual", sh);
    if (usual) usual.onclick = (e) => { const b = e.target.closest("[data-u]"); if (!b) return; const u = store.expenses.find((x) => x.id === b.dataset.u); if (!u) return; closeSheet(); logAgain(u); };
    const tsel = $("#ad-trip", sh);
    if (tsel) tsel.onchange = () => { st.tripId = tsel.value; if (sp.on && !existing) { sp.members = tripMembers(); paintSplit(); } };

    paintAmt(); paintCat(); paintDay(); paintSplit();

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
    $("#ad-cats", sh).onclick = (e) => {
      const b = e.target.closest(".cat"); if (!b) return;
      if (b.dataset.newcat) { const box = $("#ad-newcat", sh); box.innerHTML = newCatFormHTML(); bindNewCat(box, (id) => { box.innerHTML = ""; if (id) { st.cat = id; renderCats(); } paintCat(); }); $("#nc-name", box).focus(); return; }
      st.cat = b.dataset.cat; paintCat();
    };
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
      const data = { amount, cat: st.cat, merchant: st.merchant, note: $("#ad-note", sh).value.trim(), ts, hidden: sp.on ? false : $("#ad-hide", sh).checked, tripId: st.tripId };
      if (isOpening) Object.assign(data, { isSplit: true, members: existing.members, paidBy: { [Object.keys(existing.paidBy)[0]]: amount }, shares: { [Object.keys(existing.shares)[0]]: amount }, method: "exact", splitInput: {} });
      else if (sp.on) {
        const { res, paid } = calc();
        const involved = new Set([...sp.members, ...Object.keys(paid.paidBy)]);
        if (!sp.members.length) return toast("👥", "Pick who it's split between");
        if (involved.size < 2) return toast("👥", "Add at least one other person");
        if (!paid.ok) return toast("💸", "The amounts paid don't add up to the total");
        if (!res.ok) return toast("➗", "The split doesn't add up yet");
        const input = sp.method === "items" ? { assign: sp.assign } : Object.fromEntries(sp.members.filter((u) => sp.input[u] !== undefined && sp.input[u] !== "").map((u) => [u, Number(sp.input[u]) || 0]));
        Object.assign(data, { isSplit: true, members: [...involved], paidBy: paid.paidBy, shares: res.shares, method: sp.method, splitInput: input });
      } else if (existing?.isSplit) data.isSplit = false;
      S.lastCat = st.cat; localStorage.setItem("kh-lastcat", st.cat);
      const myShare = data.isSplit ? data.shares[me()] || 0 : amount;
      const before = sum(inRange(of(me()), som(0), som(1)));
      closeSheet();
      if (existing) { await store.updateExpense(existing.id, data); toast("✏️", "Updated"); return; }
      if (!sp.on && $("#ad-repeat", sh)?.checked) {
        data.recurringId = await store.add("recurring", { uid: me(), amount, cat: data.cat, merchant: data.merchant, note: data.note, day: Math.min(28, new Date(ts).getDate()), active: true, last: ymOf(ts) });
        data.source = "recurring";
      }
      const newId = await store.addExpense(data);
      const undo = { action: "Undo", onAction: () => { store.deleteExpense(newId); if (data.recurringId) store.remove("recurring", data.recurringId); toast("↩️", "Removed"); } };
      const c = CAT[st.cat], budget = budgetOf(me());
      const after = before + (ts >= som(0) ? myShare : 0);
      if (data.isSplit) {
        const d = (data.paidBy[me()] || 0) - (data.shares[me()] || 0);
        toast("👥", `Split ${fmt(amount)} · ${Math.abs(d) < 1 ? "you're square" : d > 0 ? `you're owed ${fmt(d)}` : `you owe ${fmt(-d)}`}`, undo);
      } else if (before <= budget && after > budget) toast("💥", "That one tipped you over budget", undo);
      else toast(st.merchant ? MER[st.merchant].e : c.e, `${fmt(amount)} on ${st.merchant ? MER[st.merchant].name : c.name.toLowerCase()}${data.recurringId ? " · repeats monthly 🔁" : ""}`, undo);
    };
    const del = $("#ad-del", sh);
    if (del) del.onclick = () => { closeSheet(); deleteWithUndo(existing); };
    const chatBtn = $("#ad-chat", sh);
    if (chatBtn) chatBtn.onclick = () => { closeSheet(); setTimeout(() => openComments(existing), 320); };
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    const scanBtn = sh.querySelector('[data-sheet="ok"]');
    if (!existing) scanBtn.onclick = () => { closeSheet(); pickScan(); };
  });
}

/* ---------------------------- Scan a screenshot (Gemini) ---------------------------- */
// Kept invisible but on-screen near the bottom: iOS anchors its Photo Library / Take Photo menu to this element
const scanInput = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", multiple: true });
scanInput.setAttribute("aria-hidden", "true");
scanInput.tabIndex = -1;
Object.assign(scanInput.style, { position: "fixed", left: "50%", bottom: "calc(var(--tab-h) + 8px)", width: "1px", height: "1px", opacity: "0", pointerEvents: "none", zIndex: "-1" });
document.body.appendChild(scanInput);
scanInput.addEventListener("change", () => {
  const files = [...scanInput.files].filter((f) => /^image\//.test(f.type)).slice(0, 5);
  scanInput.value = "";
  if (files.length) openScan(files);
});
// Must run inside the tap itself so iOS opens the photo picker
function pickScan() { scanInput.click(); }

function scanErrorText(e) {
  const m = String(e?.message || e);
  if (!navigator.onLine || (e?.name === "TypeError" && /failed to fetch|load failed|networkerror/i.test(m))) return "You seem to be offline. Scanning needs internet.";
  if (/\[(401|403)|app check|permission|unauthenticated|api key/i.test(m)) return "Scanning is blocked on the server side right now. Tell Adhil — it's a setup issue, not your screenshot.";
  if (/\[429|quota|resource_exhausted|rate/i.test(m)) return "The free scanning limit is used up for now. Try again later, or add it by hand.";
  if (/\[(500|502|503|504)|high demand|unavailable|overloaded|internal/i.test(m)) return "Gemini is busy right now. Wait a minute and tap Try again.";
  if (/timeout|timed out|abort/i.test(m)) return "That took too long. Tap Try again.";
  if (e instanceof SyntaxError) return "The answer came back garbled. Tap Try again.";
  return "Something went wrong reading that. Tap Try again.";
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
        body.innerHTML = `${thumbs()}<div class="empty"><div class="art">🧐</div><h4>Couldn't read that</h4><p>${esc(st.problem)}</p>${st.detail ? `<p class="sc-detail">${esc(st.detail)}</p>` : ""}</div>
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
        st.detail = "";
        if (!list.length) { st.phase = "error"; st.problem = problem || "No spends found in that screenshot. Try one that shows the amount and date clearly."; }
        else { markDupes(list); st.list = list; st.phase = "results"; }
      } catch (e) {
        if (st.ctl.cancelled) return;
        console.error(e);
        st.phase = "error";
        st.problem = scanErrorText(e);
        st.detail = String(e?.message || e).replace(/https?:\/\/\S+/g, "").slice(0, 140);
      }
      paint();
    }
    run();
  });
}

function openRecurring() {
  const paint = (sh) => {
    const list = (store.recurring || []).filter((r) => r.uid === me()).sort((a, b) => a.day - b.day);
    const ym = ymOf(Date.now());
    $("#rc-body", sh).innerHTML = `<p class="scan-lead">These log themselves each month on the day shown, and Home counts the ones still to come.</p>
      ${list.length ? `<div class="list">${list.map((r) => { const m = MER[r.merchant], c = CAT[r.cat] || CAT.other; return `<div class="recur-row" style="${r.active ? "" : "opacity:.5"}">
        <div class="ic" style="--c:${c.c};width:38px;height:38px;border-radius:11px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,var(--c) 18%,transparent)">${m ? m.e : c.e}</div>
        <div class="tx"><div class="t1">${esc(r.note || m?.name || c.name)}</div><div class="t2"><span class="num">${fmt(r.amount)}</span> · every month on the ${r.day}${r.day >= 11 && r.day <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[r.day % 10] || "th"} · ${r.last === ym ? "logged this month ✓" : r.active ? "coming up" : "paused"}</div></div>
        <span class="switch"><input type="checkbox" data-tog="${esc(r.id)}" ${r.active ? "checked" : ""} aria-label="Active"/><i></i></span>
        <button class="x" data-del="${esc(r.id)}" aria-label="Delete">✕</button></div>`; }).join("")}</div>`
      : `<div class="card"><div class="empty"><div class="art">🔁</div><h4>No recurring bills</h4><p>Rent, Netflix, phone recharge, SIPs… add them once and forget.</p></div></div>`}
      <button class="btn primary" id="rc-add" style="margin-top:14px">＋ Add a recurring bill</button>`;
    sh.querySelectorAll("[data-tog]").forEach((t) => (t.onchange = async () => { await store.update("recurring", t.dataset.tog, { active: t.checked }); }));
    sh.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (!confirm("Stop this recurring bill? Past entries stay.")) return; await store.remove("recurring", b.dataset.del); setTimeout(() => paint(sh), 50); }));
    $("#rc-add", sh).onclick = () => { closeSheet(); setTimeout(() => openAdd(null, { repeat: true, cat: "bills" }), 320); };
  };
  openSheet(`${head("Recurring bills", "Done")}<div class="sh-body" id="rc-body"></div>`, (sh) => { sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet; paint(sh); });
}

function openShortcutHelp() {
  const base = location.origin + location.pathname;
  const url = `${base}?log=1&amt=`;
  openSheet(`${head("Siri & Action Button", "Done")}<div class="sh-body" style="padding-top:10px">
    <p class="scan-lead">Make a one-tap “Log spend” shortcut. It asks for the amount and opens Kharcha with it filled in. You pick the category and tap Add.</p>
    <div class="card pad"><ol class="steps">
      <li><b class="n">1</b><span>Open the <b>Shortcuts</b> app, tap <b>+</b>, and name it <b>Log spend</b>.</span></li>
      <li><b class="n">2</b><span>Add the action <b>Ask for Input</b>. Set the type to <b>Number</b> and the prompt to “How much?”.</span></li>
      <li><b class="n">3</b><span>Add <b>Open URLs</b> and paste this, then put the <b>Provided Input</b> variable at the end:<span class="code-box">${esc(url)}</span></span></li>
      <li><b class="n">4</b><span>Run it from the Home Screen, from the <b>Action Button</b> (Settings → Action Button → Shortcut) or say “Hey Siri, log spend”.</span></li>
    </ol></div>
    <button class="btn plain" id="sc-copy" style="margin-top:12px">📋 Copy the link</button>
    <p class="foot">Shortcuts open links in Safari, so sign in to Kharcha in Safari once as well.<br/>Extra options: add <b>&amp;cat=food</b> or <b>&amp;m=zomato</b> to pre-pick a category or app.</p>
  </div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    $("#sc-copy", sh).onclick = async () => { try { await navigator.clipboard.writeText(url); toast("📋", "Link copied"); } catch { toast("🔗", url); } };
  });
}

/* ---------------------------- Search ---------------------------- */
function openSearch() {
  const st = { q: "", scope: "me", period: "3m", cat: "", flag: "" };
  openSheet(`${head("Search", "Done")}<div class="sh-body">
    <div class="search-box"><span>🔍</span><input id="sr-q" type="search" placeholder="Biryani, Zepto, >2000, milk…" autocomplete="off" enterkeyhint="search" /></div>
    <div class="seg" style="margin:10px 0 8px" id="sr-scope"><button class="on" data-s="me">Mine</button><button data-s="squad">Whole squad</button></div>
    <div class="hscroll chips-row" id="sr-filters">
      ${[["1m", "This month"], ["3m", "3 months"], ["all", "Everything"]].map(([k, l]) => `<button class="fchip ${k === "3m" ? "on" : ""}" data-p="${k}">${l}</button>`).join("")}
      <span class="fsep"></span>
      ${[["big", "Over ₹2,000"], ["split", "👥 Split"], ["items", "🧾 Has items"]].map(([k, l]) => `<button class="fchip" data-f="${k}">${l}</button>`).join("")}
      <span class="fsep"></span>
      ${CATS.map((c) => `<button class="fchip" data-c="${c.id}">${c.e} ${c.name}</button>`).join("")}
    </div>
    <div id="sr-res"></div>
  </div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    const res = $("#sr-res", sh);
    const run = () => {
      const base = st.scope === "me" ? of(me()) : allExp().filter((e) => e.source !== "opening");
      const since = st.period === "1m" ? som(0) : st.period === "3m" ? Date.now() - 92 * DAY : 0;
      const toks = st.q.toLowerCase().split(/\s+/).filter(Boolean);
      const list = base.filter((e) => {
        if (e.ts < since) return false;
        if (st.cat && catFor(e).id !== st.cat) return false;
        if (st.flag === "big" && e.amount < 2000) return false;
        if (st.flag === "split" && !(e.isSplit || e.full)) return false;
        if (st.flag === "items" && !(Array.isArray(e.items) && e.items.length)) return false;
        if (!toks.length) return true;
        const c = catFor(e), m = merFor(e);
        const hay = [e.note, m?.name, c.name, tripById(e.tripId)?.name, st.scope === "squad" ? prof(e.uid).name : "", ...(c.id !== "private" && Array.isArray(e.items) ? e.items.map((i) => i.n) : [])].join(" ").toLowerCase();
        return toks.every((t) => {
          const cmp = t.match(/^([<>])(\d+)$/);
          if (cmp) return cmp[1] === ">" ? e.amount > Number(cmp[2]) : e.amount < Number(cmp[2]);
          if (/^\d+$/.test(t)) return Math.abs(e.amount - Number(t)) < 1 || hay.includes(t);
          return hay.includes(t);
        });
      });
      res.innerHTML = `<div class="drill-top" style="padding-top:14px"><b class="num">${fmt(sum(list))}</b><span>${list.length} result${list.length === 1 ? "" : "s"}${st.period === "all" ? "" : st.period === "1m" ? " · this month" : " · last 3 months"}</span></div>
        ${list.length ? groupedList(list.slice(0, 150), true) : `<div class="empty"><div class="art">🔎</div><h4>Nothing found</h4><p>Try another word, or widen the period.</p></div>`}
        ${st.period !== "1m" ? `<p class="foot">Searches everything from the last 4 months, plus every split.</p>` : ""}`;
    };
    let tmr;
    $("#sr-q", sh).addEventListener("input", (e) => { st.q = e.target.value; clearTimeout(tmr); tmr = setTimeout(run, 120); });
    $("#sr-scope", sh).onclick = (e) => { const b = e.target.closest("[data-s]"); if (!b) return; st.scope = b.dataset.s; sh.querySelectorAll("#sr-scope button").forEach((x) => x.classList.toggle("on", x === b)); run(); };
    $("#sr-filters", sh).onclick = (e) => {
      const b = e.target.closest(".fchip"); if (!b) return;
      if (b.dataset.p) { st.period = b.dataset.p; sh.querySelectorAll("[data-p]").forEach((x) => x.classList.toggle("on", x === b)); }
      if (b.dataset.f) { st.flag = st.flag === b.dataset.f ? "" : b.dataset.f; sh.querySelectorAll("[data-f]").forEach((x) => x.classList.toggle("on", x.dataset.f === st.flag)); }
      if (b.dataset.c) { st.cat = st.cat === b.dataset.c ? "" : b.dataset.c; sh.querySelectorAll("[data-c]").forEach((x) => x.classList.toggle("on", x.dataset.c === st.cat)); }
      run();
    };
    sh.addEventListener("click", (e) => { if (e.target.closest("#sr-res")) routeInSheet(e); });
    run();
    setTimeout(() => $("#sr-q", sh)?.focus(), 400);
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
      const ex = findExp(id);
      if (!canEdit(ex)) return;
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
/* Swipe actions on rows (iOS style)                                   */
/* ================================================================== */
const SW_R = 192, SW_L = 84;
let swipe = null, openSw = null;
const commentCount = (id) => { const c = store?.commentsBy?.[id]; return c ? c.length : 0; };
function closeSw(except) {
  if (openSw && openSw !== except && openSw.isConnected) { const it = openSw.querySelector(":scope > .item"); if (it) it.style.transform = ""; openSw.classList.remove("open-l", "open-r"); }
  if (openSw !== except) openSw = null;
}
document.addEventListener("touchstart", (e) => {
  const sw = e.target.closest(".sw");
  if (!sw) { closeSw(); return; }
  if (e.target.closest("[data-swa]")) return;
  closeSw(sw);
  const item = sw.querySelector(":scope > .item");
  const base = sw.classList.contains("open-l") ? -SW_R : sw.classList.contains("open-r") ? SW_L : 0;
  swipe = { sw, item, x0: e.touches[0].clientX, y0: e.touches[0].clientY, base, dx: 0, mode: null };
}, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (!swipe) return;
  const dx = e.touches[0].clientX - swipe.x0, dy = e.touches[0].clientY - swipe.y0;
  if (!swipe.mode) {
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) swipe.mode = "h";
    else if (Math.abs(dy) > 10) { swipe = null; return; } else return;
  }
  const canL = swipe.sw.dataset.cansplit === "1";
  const x = Math.max(-SW_R - 24, Math.min(canL ? SW_L + 24 : 0, swipe.base + dx));
  swipe.dx = dx;
  swipe.item.style.transition = "none";
  swipe.item.style.transform = `translateX(${x}px)`;
}, { passive: true });
document.addEventListener("touchend", () => {
  if (!swipe) return;
  const s = swipe; swipe = null;
  if (s.mode !== "h") return;
  s.item.style.transition = "";
  const x = s.base + s.dx;
  s.sw.classList.remove("open-l", "open-r");
  if (x < -SW_R / 3) { s.item.style.transform = `translateX(${-SW_R}px)`; s.sw.classList.add("open-l"); openSw = s.sw; }
  else if (x > SW_L / 2 && s.sw.dataset.cansplit === "1") { s.item.style.transform = `translateX(${SW_L}px)`; s.sw.classList.add("open-r"); openSw = s.sw; }
  else { s.item.style.transform = ""; openSw = null; }
  s.sw.dataset.justSwiped = "1";
  setTimeout(() => { delete s.sw.dataset.justSwiped; }, 350);
});
// Capture phase: swipe buttons act here; a tap on an open row just closes it
document.addEventListener("click", (e) => {
  const sw = e.target.closest(".sw");
  const a = e.target.closest("[data-swa]");
  if (a && sw) {
    e.stopPropagation(); e.preventDefault();
    const ex = findExp(sw.dataset.sw);
    const inSheet = !!sw.closest("#sheet-root");
    closeSw();
    const go = (fn) => { if (inSheet) { closeSheet(); setTimeout(fn, 320); } else fn(); };
    if (!ex) return;
    if (a.dataset.swa === "del" && canEdit(ex)) { if (inSheet) closeSheet(); deleteWithUndo(ex); }
    if (a.dataset.swa === "edit" && canEdit(ex)) go(() => openAdd(ex));
    if (a.dataset.swa === "split") go(() => openAdd(ex, { split: true }));
    if (a.dataset.swa === "chat") go(() => openComments(ex));
    return;
  }
  if (sw && (sw.dataset.justSwiped || sw.classList.contains("open-l") || sw.classList.contains("open-r"))) { e.stopPropagation(); e.preventDefault(); closeSw(); return; }
  if (openSw && !sw) closeSw();
}, true);

/* ================================================================== */
/* Usual spends (one-tap repeats) and the long-press + menu            */
/* ================================================================== */
function usualSpends() {
  const since = Date.now() - 90 * DAY;
  const map = {};
  for (const e of store.expenses) {
    if (e.uid !== me() || e.isSplit || e.ts < since || e.source === "recurring" || pendingDel.has(e.id)) continue;
    const k = `${e.cat}|${e.merchant || ""}|${String(e.note || "").toLowerCase().trim()}|${e.amount}`;
    (map[k] ||= { e, n: 0, last: 0 }).n++;
    map[k].last = Math.max(map[k].last, e.ts);
  }
  return Object.values(map).filter((x) => x.n >= 2).sort((a, b) => b.n + b.last / 1e13 - (a.n + a.last / 1e13)).slice(0, 8).map((x) => x.e);
}
const lastSpend = () => store.expenses.find((e) => e.uid === me() && !e.isSplit && !pendingDel.has(e.id));
async function logAgain(e) {
  const data = { amount: e.amount, cat: e.cat, merchant: e.merchant || "", note: e.note || "", ts: Date.now(), hidden: !!e.hidden, tripId: activeTrip()?.id || "" };
  const id = await store.addExpense(data);
  const c = CAT[e.cat] || CAT.other;
  toast(MER[e.merchant]?.e || c.e, `${fmt(e.amount)} · ${e.note || MER[e.merchant]?.name || c.name} logged`, { action: "Undo", onAction: () => { store.deleteExpense(id); toast("↩️", "Removed"); } });
}
const usualLabel = (e) => { const m = MER[e.merchant], c = CAT[e.cat] || CAT.other; const name = e.note || m?.name || c.name; return `${m ? m.e : c.e} ${name.length > 16 ? name.slice(0, 15) + "…" : name}`; };

function bindFab(fab) {
  let timer = null, opened = false;
  const start = () => { opened = false; clearTimeout(timer); timer = setTimeout(() => { opened = true; openFabMenu(); navigator.vibrate?.(15); }, 420); };
  const cancel = () => clearTimeout(timer);
  fab.addEventListener("pointerdown", start);
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => fab.addEventListener(ev, cancel));
  fab.addEventListener("contextmenu", (e) => e.preventDefault());
  fab.addEventListener("click", (e) => { if (opened) { e.stopPropagation(); e.preventDefault(); opened = false; } }, true);
}
function openFabMenu() {
  closeFabMenu();
  const last = lastSpend(), today = isoDay(Date.now()), trip = activeTrip() || myTrips().find((t) => !t.archived && (!t.end || t.end >= today));
  const wrap = document.createElement("div");
  wrap.className = "fab-menu-wrap";
  wrap.innerHTML = `<div class="fab-menu" role="menu">
    <button data-fab="scan" role="menuitem"><span>✨</span>Scan a screenshot</button>
    <button data-fab="split" role="menuitem"><span>👥</span>Split a spend</button>
    ${last ? `<button data-fab="last" role="menuitem"><span>🔁</span>Again: ${esc(usualLabel(last).slice(2))} · ${fmt(last.amount)}</button>` : ""}
    ${trip ? `<button data-fab="trip" role="menuitem"><span>${esc(trip.emoji)}</span>Add to ${esc(trip.name)}</button>` : ""}
  </div>`;
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add("show"));
  wrap.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fab]");
    if (b?.dataset.fab === "scan") pickScan(); // must stay inside the tap for iOS
    closeFabMenu();
    if (!b) return;
    if (b.dataset.fab === "split") openAdd(null, { split: true });
    if (b.dataset.fab === "last" && last) logAgain(last);
    if (b.dataset.fab === "trip" && trip) openAdd(null, { tripId: trip.id });
  });
}
function closeFabMenu() { document.querySelectorAll(".fab-menu-wrap").forEach((w) => w.remove()); }

/* ================================================================== */
/* Comments                                                            */
/* ================================================================== */
function openComments(e) {
  if (!e) return;
  const c = catFor(e), m = merFor(e);
  const title = esc(e.note || m?.name || c.name);
  const who = e.isSplit ? `${esc(nameOf(Object.keys(e.paidBy || {})[0] || e.uid))} paid ${fmt(e.amount)} · split ${Object.keys(e.shares || {}).length} ways` : `${esc(nameOf(e.uid))} · ${fmt(e.amount)}`;
  openSheet(`${head("Comments", "Done")}<div class="sh-body chat-body">
    <div class="chat-top"><div class="ic" style="--c:${c.c}">${m ? m.e : c.e}</div><div><b>${title}</b><div class="t2">${who} · ${rel(e.ts)}</div></div></div>
    <div id="ch-list" class="chat-list"></div>
    <form id="ch-form" class="chat-bar"><input id="ch-in" type="text" maxlength="300" placeholder="Say something…" autocomplete="off" enterkeyhint="send" /><button type="submit" aria-label="Send">↑</button></form>
  </div>`, (sh) => {
    sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet;
    const list = $("#ch-list", sh);
    const paint = () => {
      const cs = store.commentsBy?.[e.id] || [];
      list.innerHTML = cs.length ? cs.map((x) => `<div class="bub ${x.uid === me() ? "mine" : ""}">${x.uid === me() ? "" : avatar(x.uid, "sm")}<div><div class="bub-t">${esc(x.text)}</div><div class="bub-m">${x.uid === me() ? "" : esc(prof(x.uid).name) + " · "}${rel(x.ts)}${x.uid === me() ? ` · <button class="bub-del" data-del="${esc(x.id)}">delete</button>` : ""}</div></div></div>`).join("")
        : `<div class="empty" style="padding:20px"><div class="art" style="font-size:40px">💬</div><p>No comments yet. Start the roast.</p></div>`;
      list.scrollTop = list.scrollHeight;
    };
    paint();
    const off = store.on(() => { if (!sh.isConnected) { off(); return; } paint(); });
    list.addEventListener("click", async (ev) => { const b = ev.target.closest("[data-del]"); if (!b) return; await store.remove("comments", b.dataset.del); });
    $("#ch-form", sh).onsubmit = async (ev) => {
      ev.preventDefault();
      const inp = $("#ch-in", sh), text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      await store.add("comments", { eid: e.id, uid: me(), text, ts: Date.now() });
    };
  });
}

/* ================================================================== */
/* Celebrations                                                        */
/* ================================================================== */
function confetti(amount = 140) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas");
  cv.className = "confetti";
  const W = (cv.width = innerWidth * devicePixelRatio), H = (cv.height = innerHeight * devicePixelRatio);
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  const cols = ["#7C4DFF", "#FF5C8A", "#FFD60A", "#34C759", "#0A84FF", "#FF9500"];
  const ps = [...Array(amount)].map(() => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 26 * devicePixelRatio, vy: (-Math.random() * 22 - 8) * devicePixelRatio, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4, w: (6 + Math.random() * 6) * devicePixelRatio, h: (8 + Math.random() * 10) * devicePixelRatio, c: cols[(Math.random() * cols.length) | 0] }));
  const t0 = performance.now();
  const step = (t) => {
    const k = (t - t0) / 1800;
    ctx.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += 0.9 * devicePixelRatio; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - k); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
    if (k < 1) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}
function celebrateSettle(from, to) {
  const other = from === me() ? to : to === me() ? from : null;
  confetti(other ? 160 : 90);
  if (!other) return;
  setTimeout(() => {
    const v = between(pairwise(store.splitExpenses || [], store.settlements || []), me(), other);
    if (Math.abs(v) < 1) toast("🎉", `All square with ${prof(other).name}!`);
  }, 900);
}
function celebrateMilestones() {
  const flag = (k) => { try { if (localStorage.getItem(k)) return false; localStorage.setItem(k, "1"); return true; } catch { return false; } };
  const lm = som(-1), lmEnd = som(0);
  const lastMonth = inRange(of(me()), lm, lmEnd);
  if (lastMonth.length >= 5 && sum(lastMonth) <= budgetOf(me()) && flag(`kh-cel-${ymOf(lm)}`)) {
    setTimeout(() => { confetti(); toast("🏆", `You finished ${monthName(lm)} under budget!`); }, 900);
    return;
  }
  const sk = streak(me());
  for (const n of [7, 30, 100]) if (sk >= n && flag(`kh-streak-${n}-${ymOf(Date.now())}`)) { setTimeout(() => { confetti(100); toast("🔥", `${n}-day logging streak!`); }, 900); return; }
}

/* ================================================================== */
/* Custom categories (shared with the squad)                           */
/* ================================================================== */
const BUILTIN_CATS = CATS.map((c) => c.id);
function applyCustomCats() {
  for (let i = CATS.length - 1; i >= 0; i--) if (CATS[i].custom) { delete CAT[CATS[i].id]; CATS.splice(i, 1); }
  for (const c of store.categories || []) {
    if (!c.id || BUILTIN_CATS.includes(c.id)) continue;
    const cat = { id: c.id, name: c.name || "Custom", e: c.e || "🏷️", c: safeColor(c.c), custom: true, createdBy: c.createdBy };
    CATS.push(cat); CAT[cat.id] = cat;
  }
}
const CAT_EMOJI = ["🐶", "🍲", "🎓", "💄", "🏋️", "🧒", "🎁", "🛠️", "🏠", "📚", "🎮", "🌿", "💸", "🍺", "🚬", "🙏"];
function newCatFormHTML() {
  return `<div class="newcat" id="nc">
    <div class="nc-row"><input id="nc-e" class="nc-emoji" maxlength="4" value="🐶" aria-label="Emoji" /><input id="nc-name" type="text" maxlength="20" placeholder="Category name, e.g. Pet" /></div>
    <div class="nc-emojis">${CAT_EMOJI.map((e) => `<button type="button" data-ne="${e}">${e}</button>`).join("")}</div>
    <div class="swatches" id="nc-col">${COLORS.map((c, i) => `<button type="button" aria-label="colour" data-nc="${c}" class="${i === 2 ? "on" : ""}" style="--c:${c}"></button>`).join("")}</div>
    <div class="row-btns" style="grid-template-columns:1fr 1fr"><button type="button" class="btn plain" id="nc-cancel">Cancel</button><button type="button" class="btn primary" id="nc-save">Add category</button></div>
  </div>`;
}
function bindNewCat(root, onDone) {
  let col = COLORS[2];
  root.querySelectorAll("[data-ne]").forEach((b) => (b.onclick = () => { $("#nc-e", root).value = b.dataset.ne; }));
  $("#nc-col", root).onclick = (e) => { const b = e.target.closest("[data-nc]"); if (!b) return; col = b.dataset.nc; root.querySelectorAll("[data-nc]").forEach((x) => x.classList.toggle("on", x === b)); };
  $("#nc-cancel", root).onclick = () => onDone(null);
  $("#nc-save", root).onclick = async () => {
    const name = $("#nc-name", root).value.trim(), e = $("#nc-e", root).value.trim() || "🏷️";
    if (!name) return toast("✏️", "Name the category");
    if (CATS.some((c) => c.name.toLowerCase() === name.toLowerCase())) return toast("🤔", "That category already exists");
    const id = await store.add("categories", { name, e, c: col });
    const cat = { id, name, e, c: col, custom: true, createdBy: me() };
    if (!CAT[id]) { CATS.push(cat); CAT[id] = cat; }
    toast(e, `${name} added for the whole squad`);
    onDone(id);
  };
}
function openCategories() {
  const paint = (sh) => {
    const mine = CATS.filter((c) => c.custom);
    $("#cat-body", sh).innerHTML = `<p class="scan-lead">Custom categories are shared with the whole squad and work everywhere: adding, scanning, insights and search.</p>
      ${mine.length ? `<div class="list">${mine.map((c) => `<div class="recur-row"><div style="width:38px;height:38px;border-radius:11px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,${c.c} 18%,transparent)">${esc(c.e)}</div><div class="tx"><div class="t1">${esc(c.name)}</div><div class="t2">added by ${esc(nameOf(c.createdBy))}</div></div>${c.createdBy === me() ? `<button class="x" data-del="${esc(c.id)}" aria-label="Delete">✕</button>` : ""}</div>`).join("")}</div>` : ""}
      <div id="cat-new" style="margin-top:14px"><button class="btn primary" id="cat-add">＋ New category</button></div>`;
    sh.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (!confirm("Delete this category? Spends in it will show as Other.")) return; await store.remove("categories", b.dataset.del); setTimeout(() => { applyCustomCats(); paint(sh); }, 80); }));
    $("#cat-add", sh).onclick = () => { const box = $("#cat-new", sh); box.innerHTML = newCatFormHTML(); bindNewCat(box, () => { applyCustomCats(); paint(sh); }); };
  };
  openSheet(`${head("Categories", "Done")}<div class="sh-body" id="cat-body"></div>`, (sh) => { sh.querySelector('[data-sheet="cancel"]').onclick = closeSheet; paint(sh); });
}

/* ================================================================== */
/* Toast                                                               */
/* ================================================================== */
let toastTimer;
function toast(emoji, text, opt = {}) {
  const root = $("#toast-root");
  root.innerHTML = `<div class="toast"><span class="e">${esc(emoji)}</span><span>${esc(text)}</span>${opt.action ? `<button class="toast-act">${esc(opt.action)}</button>` : ""}</div>`;
  const t = $(".toast", root);
  const hide = () => { if (t.isConnected) { t.classList.add("out"); setTimeout(() => t.remove(), 300); } };
  if (opt.action) $(".toast-act", t).onclick = () => { clearTimeout(toastTimer); hide(); opt.onAction?.(); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hide, opt.ms || (opt.action ? 5000 : 2300));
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
    case "edit": { const ex = findExp(a1); if (canEdit(ex)) openAdd(ex); break; }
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
    case "sseg": S.squadSeg = a1; S.renderedTab = null; render(); break;
    case "drill": drill(a1, a2); break;
    case "comments": openComments(findExp(a1) || store.expenses.find((x) => x.id === a1)); break;
    case "categories": openCategories(); break;
    case "hdrill": { const list = inRange(of(me()), som(0), som(1)); S.drill = { who: me(), list, label: monthName(som(0)), a: som(0) }; drill("cat", a1); break; }
    case "search": openSearch(); break;
    case "person": openPerson(a1); break;
    case "settle": openSettle(a1, a2, Number(el.dataset.act.split(":")[3])); break;
    case "settle-any": openSettle(); break;
    case "settle-edit": openSettleEdit(a1); break;
    case "split-new": openAdd(null, { split: true }); break;
    case "opening": openOpening(); break;
    case "trip-new": openTripForm(); break;
    case "trip": openTrip(a1); break;
    case "mate": S.statsWho = a1; S.statsOffset = 0; S.tab = "stats"; render(); break;
    case "who": S.statsWho = a1; render(); break;
    case "month": S.statsOffset = Math.min(0, Math.max(-24, S.statsOffset + Number(a1))); render(); break;
    case "profile": openProfile(); break;
    case "see-all": openAllHistory(); break;
    case "export": exportCSV(); break;
    case "scan": pickScan(); break;
    case "recurring": openRecurring(); break;
    case "shortcut": openShortcutHelp(); break;
    case "go-bal": S.tab = "squad"; S.squadSeg = "balances"; render(); break;
    case "install-help": openInstallHelp(); break;
    case "invite": invite(); break;
    case "dismiss-install": localStorage.setItem("kh-install-x", "1"); render(); break;
    case "signout": if (store.mode === "demo" || confirm("Sign out of Kharcha?")) { S.tab = "home"; S.heroShown = 0; await store.signOut(); } break;
    case "demo-reset": localStorage.removeItem("kharcha-demo-v4"); location.reload(); break;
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
