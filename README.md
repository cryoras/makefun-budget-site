# NestEgg — Household Budget Planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/cryoras/makefun-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/cryoras/makefun-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A calm, working household budget site for the make.fun bounty
**"Make the best household budget site"**
(`best-household-budget-site-20261126-1457`).

NestEgg helps a household see its month at a glance: income, spending by
category, budgets, savings goals, recurring bills, and a 50/30/20 planner —
all running entirely in the browser, with the numbers stored on the device
(`localStorage`). No account, no server, no network requests.

## Pages

- **Dashboard** (`#/`) — month summary cards, a donut chart of spending by
  category, a 6-month spending bar chart, recent transactions, upcoming bills.
- **Transactions** (`#/transactions`) — the full ledger (28 seeded November
  2026 transactions), search, category filter, running balance, add and
  delete transactions.
- **Monthly budget** (`#/budget`) — per-category budget cards with progress
  bars, over-budget flags, and editable monthly limits.
- **Savings goals** (`#/goals`) — four goals with progress, add-money
  contributions (recorded in the ledger), plus a compound-interest savings
  calculator.
- **Bills & recurring** (`#/bills`) — recurring bills with due dates and a
  paid/unpaid toggle that updates the ledger.
- **50/30/20 calculator** (`#/calculator`) — split after-tax income across
  needs, wants, and savings, and compare the plan with actual spending.

## Run it

Any static server works; the kit's own will do:

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `app/` — the site: `index.html`, `style.css`, `main.js` (router + events),
  `views.js` (page templates), `data.js` (seed household), `store.js`
  (localStorage state), `calc.js` (money math), `charts.js` (canvas charts),
  `animations.js` (anime.js entrance motion), `vendor/anime.esm.min.js`
  (anime.js v4.5.0, MIT, vendored — no CDN, no external requests).
- `screenshots/` — real browser renders (1280×800 desktop, 390×844 phone).

The footer on every page says the seeded household is fictional demo data
and offers a "Reset demo data" button that restores the sample household
(after a confirm, since it wipes the visitor's own entries too).
- `main.ts` — the make.fun handoff: copies `app/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored library.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `LICENSE` — MIT.

## Numbers

The seeded household is fictional and illustrative: $8,200 November income,
$3,817.68 spending, $650 saved, $3,732.32 left. Every figure on every page
comes from the same ledger, so the dashboard, budget, goals, bills, and
calculator always agree.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
