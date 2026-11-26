# Kakeibo — household budget, simply kept

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457) [![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Satoimooimo1218/makefun-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457) [![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Satoimooimo1218/makefun-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

An original household budget site for make.fun's "Make the best household
budget site" bounty, in the spirit of the Japanese paper 家計簿 (kakeibo):
one honest line per purchase, added up at the end of the month.

## Use

Open `app/index.html` in a browser (desktop or phone). It runs fully
offline — no build step, no network, no external assets. Everything you
enter is stored in your browser's localStorage and never leaves the device.

What it does:

- **Monthly summary** — income, expenses, balance and savings rate for the
  selected month, with ‹ › navigation between months.
- **Add entries** — date, income/expense, category, memo and amount; each
  entry can be deleted from the list with its × button.
- **Charts, drawn by hand on canvas** — a bar for every day's spending and
  a doughnut of expenses by category, next to a category breakdown list
  with amounts and shares.
- **Category budgets** — a monthly target per expense category with a
  progress bar that turns amber near the limit and red, with an
  "over budget by …" warning, past it. Targets are editable in place.
- **Sample data** — on first run the current month is filled with clearly
  marked example entries so the charts and budgets can be seen working;
  one click on "Clear sample data" removes them.

## Hand-in

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library. Try it with
`MAKEFUN_OUTPUT_DIR=out node main.ts`. The screenshots are real renders
of the running site in headless Chrome (three desktop views and one
390×844 phone view), each under the 256 KiB cap; in the repository they
also travel as base64 text (`screenshots/*.png.b64`) because the upload
route is text-only, and `main.ts` decodes them back when the PNG itself
is absent.

## Referral

Building on make.fun too? Join with referral code **jwj4pxny**: https://make.fun/r/jwj4pxny
