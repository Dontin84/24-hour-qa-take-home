# BUG-001: Missing `<h1>` Heading and Landmark `<main>` Region on Sauce Demo

- **Environment:**
  - OS: macOS
  - Browser / Agent & Version: Playwright Chromium (headless, `1280×800`) + `@axe-core/playwright` `4.10.1`
  - Target URL / API Base: `https://www.saucedemo.com` (`/` and `/inventory.html`)
  - Test ID: `WEB-05`

## Steps to Reproduce
1. Navigate to `https://www.saucedemo.com/`.
2. Run an automated `axe-core` scan (`new AxeBuilder({ page }).analyze()`).
3. Log in with `standard_user` / `secret_sauce` to reach `/inventory.html`.
4. Run `axe-core` scan again.

## Expected vs. Actual
- **Expected:** Both pages expose a single semantic `<h1>` heading and wrap primary content inside a landmark `<main>` region (WCAG best practice).
- **Actual:** `axe-core` reports moderate accessibility violations on both pages:
  - Login page (`/`): `page-has-heading-one` (1 node), `region` (1 node)
  - Inventory page (`/inventory.html`): `page-has-heading-one` (1 node)

## Evidence
Excerpt from `npm test` console output (`WEB-05`):
```text
AXE Login Violations: [
  'MODERATE: page-has-heading-one (1 nodes)',
  'MODERATE: region (1 nodes)'
]
AXE Inventory Violations: [ 'MODERATE: page-has-heading-one (1 nodes)' ]
```

## Severity & Priority
- **Severity:** `Medium` — Does not block sighted mouse/keyboard users, but degrades screen-reader heading/landmark navigation.
- **Priority:** `P2` — Should be fixed in the next UI polish/accessibility pass.

## Suspected Cause / Logs
- Visual headers (`Swag Labs` logo and `Products` title) are rendered with generic `<div>` / `<span>` elements rather than semantic `<h1>`, and the login form container is not wrapped in a `<main>` landmark.

## Fix Hypothesis & Retest Plan
- **Fix Hypothesis:** Change the primary page heading on each route to `<h1>` (preserving CSS styling) and wrap the login form container in `<main>`.
- **Retest Plan:** Re-run `npm run test:web -- -g WEB-05` and verify both violation arrays return `[]`, then confirm heading/landmark navigation with VoiceOver or NVDA.
