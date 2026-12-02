# Kharcha 💸

A phone-first expense tracker for a small squad of friends. Log a spend in two taps, watch your monthly budget, and see who's the thriftiest this month. It's an installable PWA: open it in Safari on iPhone and add it to the Home Screen with **Share → Add to Home Screen**.

**Live app:** https://adhilalif.github.io/kharcha/
**Demo (sample data, nothing saved to the cloud):** https://adhilalif.github.io/kharcha/?demo

## What's inside

| Screen | What it does |
| --- | --- |
| Home | Month-to-date spend vs budget, daily allowance left, last 7 days, category cards, recent spends |
| Squad | Leaderboard by share of budget used (week or month), streaks and badges, and a live feed you can react to 👀 😱 🔥 👏 🤡 |
| Insights | Category donut, day-by-day bars, month-over-month change and highlights, for you or any friend |
| Me | Profile emoji and colour, budget, CSV export, invite link |

**Apps and brands:** 32 Indian apps and brands as quick picks (Zomato, Swiggy, Zepto, Blinkit, Instamart, BigBasket, Amazon, Flipkart, Myntra, BookMyShow, Uber, Rapido, IRCTC and more). Picking one sets the category.

**Scan a screenshot:** tap **✨ Scan** in the add sheet (or Me → Scan a screenshot), then pick screenshots of GPay, Zomato, Zepto, Amazon or other order and payment screens. Gemini (free tier, through Firebase AI Logic: `gemini-3.5-flash-lite`, falling back to `gemini-3.8-flash`) reads the date, amount, app, category and grocery line items. They appear as editable receipt cards: fix anything, untick likely duplicates, then add. Insights then shows **By app** and a **Grocery basket**.

**Splits & trips:** Splitwise-style splitting (equal, exact, %, shares or by scanned items; one or several payers), per-person balances, fewest-payments plan, UPI settle-up links, WhatsApp reminders and opening balances. Trips tag spends by date, with budgets and their own settle-up. Your personal spending counts only your share.

**Everyday touches:** recurring bills, swipe rows (edit / delete / split / comment), undo, one-tap "log again" chips, long-press **+** menu, tap-to-drill charts, a spending calendar, search with filters, comment threads, squad-wide custom categories, price watch, celebrations, and a `?log=1&amt=` link for a Siri / Action Button shortcut.

Marking a spend "Hide details from squad" hides its note and category in the feed. The amount still counts in your totals.

## How it works

- Plain HTML, CSS and JS with no build step, hosted on GitHub Pages.
- Firebase Authentication (email + password) and Cloud Firestore (`asia-south1`) for shared, real-time data, with an offline cache.
- `firestore.rules` lets only the listed emails read anything. People can edit only their own spends and profile, and can add or remove only their own reaction.

## Adding or removing a friend

1. Open the Firebase console → **kharcha-squad** → Firestore → **Rules**.
2. Add or remove the email in the `inSquad()` list (lowercase), then **Publish**.
3. Send the app link. They tap **Join the squad** and sign up with that same email.

Keep `firestore.rules` in this repo in step with the console.

## Local preview

```
python3 -m http.server 8000
# then open http://localhost:8000/?demo
```
