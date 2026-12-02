// Screenshot reading: image prep, the prompt Gemini gets, and parsing its answer
import { CATS, CAT, MERCHANTS, MER, GROUPS, GRP } from "./catalog.js?v=10";
const isoDay = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export async function shrink(file) {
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

export function scanPrompt(n) {
  const t = new Date();
  return `You are reading ${n} screenshot(s) from an Indian user's phone: payment apps (Google Pay, PhonePe, Paytm, bank SMS), food delivery (Zomato, Swiggy), quick commerce (Zepto, Blinkit, Instamart, BigBasket), shopping (Amazon, Flipkart, Myntra), tickets (BookMyShow, District), rides (Uber, Ola, Rapido) and similar.
Today is ${isoDay(t)} (${t.toLocaleDateString("en-IN", { weekday: "long" })}), India time.

Extract every money-OUT spend the user made. Rules:
- One entry per real transaction or order. If the same order shows in several screenshots (order summary and payment confirmation), list it once.
- Skip money received, refunds, cashback, failed or pending payments, and transfers between the user's own accounts.
- amount: final amount actually paid in INR (after discounts; including delivery, packaging, taxes, tips), a plain number.
- date: YYYY-MM-DD. If no date is visible, use today. Resolve "Today", "Yesterday" and weekdays from today's date. If the year is missing, use the most recent date not in the future.
- time: "HH:MM" 24-hour if visible, else "".
- merchant: one of these ids ONLY when the app or brand is clearly named or shown in the screenshot (never guess from layout or colours), else "": ${MERCHANTS.map((m) => m.id).join(", ")}. merchantName: the shop, app or payee name as shown.
- cat: one of ${CATS.map((c) => (c.custom ? `${c.id} (${c.name})` : c.id)).join(", ")}. For UPI payments to a shop or person, judge from the name (a vegetable vendor is groceries, a cafe is coffee; a person's name with no clue is other).
- Petrol pumps and fuel stations (names with PETROLEUM, FUEL, HP, IOCL, Indian Oil, Bharat Petroleum, Shell, Nayara) are merchant "petrol", cat "transport". Swiggy Instamart orders are merchant "instamart". Payment app lists may show only the payee, amount and date: still return each one.
- note: under 40 characters saying what it was, e.g. "Chicken biryani + raita" or "UPI to Ramesh Kumar".
- items: ONLY for grocery and shopping orders whose line items are visible. Each item: n (short clean product name), q (pack size or quantity as shown, e.g. "500 ml x 2", or ""), p (price paid for that line, number, 0 if not shown), g (one of ${GROUPS.map((g) => g.id).join(", ")}). Eggs, chicken and fish are meat. Rice, atta, dal, oil, spices and sugar are staples. Add delivery or handling fees as an item with g "other" only if shown. Restaurant orders get items: [] and the dishes go in note.
If you can't read any spend, return {"spends":[],"problem":"short reason"}.

Reply with only JSON in exactly this shape:
{"spends":[{"date":"2026-12-01","time":"20:15","amount":432,"merchant":"zepto","merchantName":"Zepto","cat":"groceries","note":"Weekly veggies","items":[{"n":"Tomato","q":"500 g","p":32,"g":"vegetables"}]}],"problem":""}`;
}

export function parseScan(text) {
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
    if (!merchant && name) {
      const n = name.toLowerCase(), t = note.toLowerCase();
      if (!t || n.includes(t)) note = name;
      else if (!t.includes(n)) note = (name + " · " + note).slice(0, 80);
    }
    const items = Array.isArray(x?.items) ? x.items.filter((i) => i && i.n).slice(0, 80).map((i) => ({ n: String(i.n).slice(0, 60), q: String(i.q || "").slice(0, 20), p: Math.round((Number(i.p) || 0) * 100) / 100, g: GRP[i.g] ? i.g : "other" })) : [];
    return { amount, merchant, cat, date, time, note, items, on: true };
  }).filter((x) => x.amount > 0);
  return { list, problem: String(data?.problem || "") };
}

