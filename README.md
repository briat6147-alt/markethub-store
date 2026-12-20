# MarketHub Store

Jumia-style online shopping storefront with live search, category filtering, a slide-out cart drawer (`localStorage`), and a Kenyan M-Pesa STK Push checkout simulation.

## Live Demo (GitHub Pages)

Once GitHub Pages is enabled on `main` (`/ (root)`):

- `https://briat6147-alt.github.io/markethub-store/`

## Project Structure

- `index.html` — Page layout, search bar, category pills, product grid, and cart/checkout drawer
- `style.css` — Responsive grid, theme tokens, sticky header, and drawer styles
- `app.js` — Product catalog, search/category filtering, `localStorage` cart state, phone normalization, and M-Pesa prompt simulation
- `README.md` — Project documentation

## Features

- **Search & Categories:** Filter flash-sale products by keyword or category (`All`, `Phones`, `Electronics`, `Fashion`, `Home`).
- **Persistent Cart:** Add items, adjust quantities (`+` / `-`), remove items, and retain cart state across reloads via `markethub_cart_v1`.
- **M-Pesa Checkout Simulation:** Accepts `07...`, `01...`, or `254...` numbers, normalizes them to `254XXXXXXXXX`, and simulates STK Push confirmation in the browser.

## Publishing on GitHub Pages

1. Open [Settings](https://github.com/briat6147-alt/markethub-store/settings) in `markethub-store`.
2. Go to **Pages** under **Code and automation**.
3. Under **Build and deployment → Branch**, select `main` and `/ (root)`, then click **Save**.

## Notes

- Checkout is a front-end simulation only; do not store M-Pesa consumer keys or secrets in client-side code. For live Daraja STK Push payments, call your API from a backend server or serverless function.
