// Split maths. All arithmetic in paise (integers) so splits always add up exactly.
const P = (rupees) => Math.round((Number(rupees) || 0) * 100);
const R = (paise) => Math.round(paise) / 100;

// Divide `totalP` paise across keys by weight; remainder paise go to the largest fractional parts.
function apportion(totalP, weights) {
  const keys = Object.keys(weights).filter((k) => weights[k] > 0);
  const W = keys.reduce((a, k) => a + weights[k], 0);
  const out = {};
  if (!keys.length || W <= 0) return out;
  let used = 0;
  const fr = keys.map((k) => { const exact = (totalP * weights[k]) / W; const base = Math.floor(exact); out[k] = base; used += base; return [k, exact - base]; });
  fr.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  for (let i = 0; i < totalP - used; i++) out[fr[i % fr.length][0]]++;
  return out;
}

/**
 * Work out each person's share.
 * method: "equal" | "exact" | "percent" | "shares" | "items"
 * input: equal → ignored; exact → {uid: rupees}; percent → {uid: %}; shares → {uid: weight};
 *        items → {assign: {itemIndex: [uids]}}  (fees/discounts/unassigned spread in proportion)
 * Returns { shares: {uid: rupees}, left: rupees (or % for percent) still to assign, ok }
 */
export function computeShares(amount, method, members, input = {}, items = []) {
  const totalP = P(amount);
  const mem = [...new Set(members)].filter(Boolean);
  if (!mem.length || totalP <= 0) return { shares: {}, left: R(totalP), ok: false };
  let sharesP = {};
  let leftOut = 0;
  if (method === "exact") {
    let sum = 0;
    for (const u of mem) { const v = Math.max(0, P(input[u])); sharesP[u] = v; sum += v; }
    leftOut = R(totalP - sum);
    return { shares: toR(sharesP), left: leftOut, ok: Math.abs(totalP - sum) < 1 };
  }
  if (method === "percent") {
    const pct = Object.fromEntries(mem.map((u) => [u, Math.max(0, Number(input[u]) || 0)]));
    const sumPct = Object.values(pct).reduce((a, b) => a + b, 0);
    sharesP = apportion(totalP, pct);
    return { shares: toR(sharesP), left: Math.round((100 - sumPct) * 100) / 100, ok: Math.abs(sumPct - 100) < 0.01 };
  }
  if (method === "shares") {
    const w = Object.fromEntries(mem.map((u) => [u, Math.max(0, Number(input[u]) || 0)]));
    sharesP = apportion(totalP, w);
    return { shares: toR(sharesP), left: 0, ok: Object.values(w).some((x) => x > 0) };
  }
  if (method === "items" && items.length) {
    const assign = input.assign || {};
    const itemP = {};
    let assigned = 0;
    items.forEach((it, i) => {
      const who = (assign[i] || mem).filter((u) => mem.includes(u));
      const p = P(it.p);
      if (!who.length || p <= 0) return;
      assigned += p;
      const part = apportion(p, Object.fromEntries(who.map((u) => [u, 1])));
      for (const u in part) itemP[u] = (itemP[u] || 0) + part[u];
    });
    // Fees, taxes, discounts (total − items): spread in proportion to what each person's items cost
    const rest = totalP - assigned;
    if (rest !== 0) {
      const base = assigned > 0 ? itemP : Object.fromEntries(mem.map((u) => [u, 1]));
      const part = apportionSigned(rest, base);
      for (const u in part) itemP[u] = (itemP[u] || 0) + part[u];
    }
    return { shares: toR(itemP), left: 0, ok: true };
  }
  // equal
  sharesP = apportion(totalP, Object.fromEntries(mem.map((u) => [u, 1])));
  return { shares: toR(sharesP), left: 0, ok: true };
}
function apportionSigned(totalP, weights) {
  if (totalP >= 0) return apportion(totalP, weights);
  const pos = apportion(-totalP, weights);
  return Object.fromEntries(Object.entries(pos).map(([k, v]) => [k, -v]));
}
const toR = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== 0).map(([k, v]) => [k, R(v)]));

/** Payers: single payer gets the full amount; multiple payers give amounts that must add up. */
export function computePaid(amount, payers) {
  const ids = Object.keys(payers);
  if (ids.length === 1) return { paidBy: { [ids[0]]: R(P(amount)) }, left: 0, ok: true };
  let sum = 0; const out = {};
  for (const u of ids) { const v = Math.max(0, P(payers[u])); if (v) out[u] = v; sum += v; }
  return { paidBy: toR(out), left: R(P(amount) - sum), ok: Math.abs(P(amount) - sum) < 1 && sum > 0 };
}

/** Your part of a spend: your share if split, the whole thing if it's yours alone. */
export function shareOf(e, uid) {
  if (e?.isSplit) return Number(e.shares?.[uid]) || 0;
  return e?.uid === uid ? Number(e.amount) || 0 : 0;
}

/** Net balance per person (positive = others owe them). */
export function netBalances(splitExpenses, settlements) {
  const net = {};
  const add = (u, v) => { if (u) net[u] = (net[u] || 0) + v; };
  for (const e of splitExpenses) {
    if (!e.isSplit) continue;
    for (const [u, v] of Object.entries(e.paidBy || {})) add(u, P(v));
    for (const [u, v] of Object.entries(e.shares || {})) add(u, -P(v));
  }
  for (const s of settlements) { add(s.from, P(s.amount)); add(s.to, -P(s.amount)); }
  return Object.fromEntries(Object.entries(net).map(([u, v]) => [u, R(v)]));
}

/** Who owes whom, person to person (not simplified). Returns map key "a|b" = a owes b (positive). */
export function pairwise(splitExpenses, settlements) {
  const owe = {};
  const add = (a, b, p) => { if (!a || !b || a === b || !p) return; const k = a < b ? `${a}|${b}` : `${b}|${a}`; owe[k] = (owe[k] || 0) + (a < b ? p : -p); };
  for (const e of splitExpenses) {
    if (!e.isSplit) continue;
    const paid = Object.fromEntries(Object.entries(e.paidBy || {}).map(([u, v]) => [u, P(v)]));
    const share = Object.fromEntries(Object.entries(e.shares || {}).map(([u, v]) => [u, P(v)]));
    const people = new Set([...Object.keys(paid), ...Object.keys(share)]);
    const credit = {}, debit = {};
    for (const u of people) { const d = (paid[u] || 0) - (share[u] || 0); if (d > 0) credit[u] = d; else if (d < 0) debit[u] = -d; }
    const totalCredit = Object.values(credit).reduce((a, b) => a + b, 0);
    if (!totalCredit) continue;
    for (const [d, dv] of Object.entries(debit)) {
      const part = apportion(dv, credit);
      for (const [c, cv] of Object.entries(part)) add(d, c, cv);
    }
  }
  for (const s of settlements) add(s.to, s.from, P(s.amount)); // paying reduces what `from` owes `to`
  const out = {};
  for (const [k, v] of Object.entries(owe)) {
    if (Math.abs(v) < 1) continue;
    const [a, b] = k.split("|");
    if (v > 0) out[`${a}|${b}`] = R(v); else out[`${b}|${a}`] = R(-v);
  }
  return out;
}
/** Between two people: positive = `other` owes `me`. */
export function between(pw, me, other) {
  return (pw[`${other}|${me}`] || 0) - (pw[`${me}|${other}`] || 0);
}

/** Fewest payments that settle everyone (greedy largest-first). */
export function simplify(net) {
  const cred = [], debt = [];
  for (const [u, v] of Object.entries(net)) { const p = P(v); if (p > 0) cred.push([u, p]); else if (p < 0) debt.push([u, -p]); }
  cred.sort((a, b) => b[1] - a[1]); debt.sort((a, b) => b[1] - a[1]);
  const out = [];
  let i = 0, j = 0;
  while (i < debt.length && j < cred.length) {
    const x = Math.min(debt[i][1], cred[j][1]);
    if (x > 0) out.push({ from: debt[i][0], to: cred[j][0], amount: R(x) });
    debt[i][1] -= x; cred[j][1] -= x;
    if (debt[i][1] <= 0) i++;
    if (cred[j][1] <= 0) j++;
  }
  return out;
}

/** UPI deep links for settling up (opens the chosen app with payee and amount filled in). */
export function upiLinks(vpa, name, amount, note = "Kharcha settle up") {
  const q = new URLSearchParams({ pa: vpa, pn: name || "Friend", am: (Math.round(amount * 100) / 100).toFixed(2), cu: "INR", tn: note }).toString();
  return {
    gpay: `gpay://upi/pay?${q}`,
    phonepe: `phonepe://pay?${q}`,
    paytm: `paytmmp://pay?${q}`,
    any: `upi://pay?${q}`,
  };
}
