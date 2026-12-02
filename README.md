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

**Scan with Claude:** the [Kharcha Scanner](https://claude.ai/artifact/5PnpLhjAbMYgw7EYdALZkD) is a Claude-hosted page that reads screenshots of GPay, Zomato, Zepto and other order or payment screens, using the viewer's own Claude plan with no API key. It pulls out the date, amount, app, category and grocery line items (vegetables, fruits, dairy and so on). The result comes back to Kharcha by *Copy for Kharcha* → *Paste result*, or by a `#import=` link. Kharcha shows a review screen and flags likely duplicates before anything is saved. Insights then shows **By app** and a **Grocery basket**.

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
