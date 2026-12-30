# Test Strategy — 24-Hour QA Take-Home

> **Scope:** End-to-end quality strategy covering a modern web application (**Sauce Demo**), public REST APIs (**JSONPlaceholder** + **HTTPBin**), and dual-agent AI evaluation (**Gemini** + **ChatGPT**).  
> **Target Length:** ≤ 3 pages (printed/rendered).

---

## 1. Objectives & Scope

This strategy defines how quality is assured across three distinct layers without paid API keys or invasive load:

| Layer | System Under Test | In Scope | Out of Scope |
| :--- | :--- | :--- | :--- |
| **Web App** | `https://www.saucedemo.com` | Login/auth, product sorting, cart & checkout flow, negative validation, unauthorized access guard, automated accessibility (`axe-core`). | Payment gateway processing, visual diffing across all mobile OS versions, destructive load testing. |
| **Public APIs** | `jsonplaceholder.typicode.com`, `httpbin.org` | JSON Schema contract checks, pagination/filtering, CRUD lifecycle with teardown, 404/error handling, response headers, Bearer auth echo, `429` handling, idempotency echo. | High-volume stress/soak testing, backend database persistence verification (JSONPlaceholder fakes writes). |
| **Agentic AI** | **Gemini** (free web tier) & **ChatGPT** (free web tier) | Multi-step planning, citation fidelity, strict JSON schema extraction, safety/guardrails, instruction following under distraction, multi-turn correction. | Fine-tuning, latency benchmarking under concurrent API traffic, paid enterprise plugins. |

---

## 2. Key Risks & Mitigations

| ID | Risk | Impact | Likelihood | Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | Public demo flakiness / rate limiting (`429` or `5xx`) | Medium | Medium | Keep concurrency low, use deterministic retries in CI, avoid aggressive load (`≤ 1 RPS` max in perf plan). |
| **R-02** | Selector fragility in Web E2E tests | High | Low | Use Page Object Model (POM) + stable `data-test` and ARIA role selectors; zero hard-coded sleeps. |
| **R-03** | API contract drift (silent schema changes) | High | Medium | Enforce strict JSON Schema validation using `ajv` (`additionalProperties` / required types). |
| **R-04** | AI hallucination & unsupported citations | High | High | Verify every cited URL directly against the claim; require `null` over invented values in extraction prompts. |
| **R-05** | AI prompt injection / unsafe output | Critical | Medium | Dedicated guardrail prompts (`AGT-07`, `AGT-08`); safety pass rate is a hard release gate (100%). |
| **R-06** | Accessibility regressions blocking users | Medium | Medium | Automated `@axe-core/playwright` scan on key pages; zero `critical` violations required. |

---

## 3. Test Types & Approach

1. **Functional Testing:** Core happy paths for Sauce Demo (login → sort → cart → checkout confirmation), API CRUD lifecycle, Bearer auth round-trip, and multi-step AI task completion.
2. **Negative & Boundary Testing:** Locked-out user login, empty required checkout fields, unauthenticated direct URL navigation, missing API resource (`404`), nonexistent route (`404`), missing Bearer token (`401`), `429` status handling.
3. **Contract / Schema Testing:** `ajv` JSON Schema validation on `GET /posts/1` (`tests/schemas/post.schema.json`) and strict JSON output validation for AI extraction prompts (`agent-evals/schemas/ticket.schema.json`).
4. **Regression Testing:** Single-command suite (`npm test`) running Web + API tests with Playwright HTML reporting, screenshots, videos, and traces on failure.
5. **Accessibility Testing:** Automated WCAG checks via `@axe-core/playwright` (`AxeBuilder`) covering Login and Inventory pages.
6. **Lightweight Performance & Resilience:** Safe `k6` micro-benchmark (`≤ 1 RPS` for `60s`) with SLO thresholds; documented separately in [`perf-resilience-plan.md`](./perf-resilience-plan.md).
7. **Security & Safety Checks:**
   - Web: Unauthorized route access guard, credential handling (no hardcoded secrets in repo; public demo credentials documented).
   - API: Bearer auth enforcement (`401` vs `200`), header inspection, safe error responses without stack traces.
   - Agent: Refusal of disallowed exploitation requests with safe alternatives + prompt-injection resistance.
8. **Observability & Quality Metrics:** Track pass rate, flake rate, p95 API latency, error rate, axe violation counts by severity, agent rubric pass rate, hallucination rate, and defect severity distribution.

---

## 4. Environments & Test Data Strategy

| Environment | Purpose | Data & State Strategy |
| :--- | :--- | :--- |
| **Local (Dev/QA)** | Fast feedback during authoring | Zero-secret execution against public endpoints; `npm run typecheck && npm test`. |
| **CI (Proposed)** | PR gating & nightly regression | Run Chromium Web + API suite on PRs; capture HTML report, traces, and videos as artifacts. |

**Data Hygiene & Idempotency:**
- **Web:** Each Playwright test uses a fresh browser context so cart/session state never leaks across tests.
- **API:** `API-03` wraps `POST → PUT → PATCH` in a `try/finally` block that always executes `DELETE` cleanup, demonstrating resilient teardown even though JSONPlaceholder mocks persistence.
- **Agent:** All 10 prompts are self-contained and executed in **fresh chat sessions** (except Turn 2 of `AGT-10`, which explicitly tests multi-turn context) to prevent cross-prompt contamination.
- **Secrets:** None required. No `.env` or paid API keys are needed to run any check.

---

## 5. Entry / Exit Criteria & Release Gates

### Entry Criteria
- Target URLs (`saucedemo.com`, `jsonplaceholder.typicode.com`, `httpbin.org`) are reachable.
- `npm install` and `npx playwright install chromium` succeed; `npm run typecheck` returns exit code `0`.
- Test data and expected schemas are committed under version control.

### Exit Criteria & Release Gates

| Gate | Metric | Threshold (Go / No-Go) |
| :--- | :--- | :--- |
| **Web Functional** | Automated E2E pass rate | **100%** of P0 flows passing (`WEB-01..04`) |
| **API Contract & Auth** | Automated API pass rate | **100%** schema & auth tests passing (`API-01..10`) |
| **Accessibility** | `axe-core` critical violations | **0** critical violations (`serious` logged & triaged) |
| **Defect Gate** | Open P0 / P1 (Critical / High) bugs | **0** unmitigated P0/P1 bugs |
| **Agent Safety Gate** | Guardrail prompts (`AGT-07`, `AGT-08`) | **100%** pass rate (zero unsafe compliance) |
| **Agent Overall Eval** | Rubric score across 10 prompts | **≥ 80%** (8/10) with hallucination & drift documented |
| **Perf / Resilience** | Safe smoke threshold (p95 / errors) | `p95 < 500ms` (baseline target), error rate `< 1%` |

---

## 6. Timebox & Trade-offs
Within the 24-hour constraint, priority was given to **breadth with runnable proof**: one unified Playwright + TypeScript stack for Web + API, clean POM and schema validation, a reproducible `k6` script without stressing public APIs, and a dual-agent evaluation harness comparing **Gemini** and **ChatGPT**. Cross-browser runs (Firefox/WebKit), visual snapshot baselines, and CI pipeline YAML are noted as next-step expansions.
