# BUG-002: Broken Product Images and Non-Functional Price Sort for `problem_user`

- **Environment:**
  - OS: macOS
  - Browser / Agent & Version: Playwright Chromium (headless, `1280×800`)
  - Target URL / API Base: `https://www.saucedemo.com/inventory.html`
  - Test ID: Exploratory check complementing `WEB-01`

## Steps to Reproduce
1. Navigate to `https://www.saucedemo.com/`.
2. Log in with `problem_user` / `secret_sauce`.
3. Inspect the `src` attribute of all 6 product images on `/inventory.html`.
4. Select `Price (low to high)` (`value="lohi"`) from `[data-test="product-sort-container"]`.
5. Read displayed product prices from top to bottom.

## Expected vs. Actual
- **Expected:**
  - Each of the 6 products displays its unique, matching product image.
  - Selecting `Price (low to high)` sorts prices in ascending order: `[$7.99, $9.99, $15.99, $15.99, $29.99, $49.99]`.
- **Actual:**
  - All 6 product images use the exact same placeholder asset: `/assets/sl-404-Cq1a9k9X.jpg` (`1` unique image out of `6`).
  - Price list remains unsorted after selecting `lohi`: `['$29.99', '$9.99', '$15.99', '$49.99', '$7.99', '$15.99']`.

## Evidence
Live Playwright verification output:
```text
Unique image srcs for problem_user: 1 out of 6 sample: /assets/sl-404-Cq1a9k9X.jpg
Prices after lohi sort (problem_user): [ '$29.99', '$9.99', '$15.99', '$49.99', '$7.99', '$15.99' ]
```

## Severity & Priority
- **Severity:** `High` — Misleading product media and broken catalog sorting directly impair shopping usability and purchase trust.
- **Priority:** `P1` — If reproducible for real customer accounts (beyond Sauce Demo's intentional defect persona), release should be blocked until fixed.

## Suspected Cause / Logs
- Account-gated frontend defect simulation in Sauce Demo: `problem_user` overrides image URLs to `sl-404` and short-circuits the sort comparator handler.

## Fix Hypothesis & Retest Plan
- **Fix Hypothesis:** Remove/fix the defective user-branch logic so image mapping and sort state updates match `standard_user`.
- **Retest Plan:** Run `WEB-01` parameterized across both `standard_user` and `problem_user`, asserting unique image URLs per product and strictly ascending prices after `lohi` sort.
