# 24-Hour QA Take-Home

End-to-end QA deliverables covering a modern web app (**Sauce Demo**), public REST APIs (**JSONPlaceholder** + **HTTPBin**), lightweight performance planning (**k6**), and a comparative agentic AI evaluation (**Gemini** + **ChatGPT**) — automated with **Playwright + TypeScript** and zero required secrets.

---

## Quick Start (One-Command Setup & Run)

**Prerequisites:** Node.js v18+ and npm v9+. No `.env` file or API keys required.

```bash
npm install && npx playwright install chromium && npm test
```

### Useful Commands

| Command | Description |
| :--- | :--- |
| `npm test` | Run all **15** automated tests (5 Web E2E + 10 API) |
| `npm run test:web` | Run Web E2E tests only (Sauce Demo + `axe-core`) |
| `npm run test:api` | Run API tests only (JSONPlaceholder + HTTPBin + `ajv`) |
| `npm run test:headed` | Run Web E2E tests with visible Chromium window |
| `npm run typecheck` | Strict TypeScript type-check (`tsc --noEmit`) |
| `npm run report` | Open the generated Playwright HTML report |
| `k6 inspect tests/perf/smoke-load.js` | Validate the safe `k6` micro-benchmark (optional) |

---

## Repository Layout

```text
24-hour-qa-take-home/
├── README.md                          # Setup, checklist, time spent & assumptions
├── package.json                       # Single deps & scripts (zero secrets)
├── playwright.config.ts               # Projects: web-chromium + api
├── tsconfig.json                      # Strict TypeScript config
├── strategy/
│   ├── test-strategy.md               # ≤ 3 pages: scope, risks, test types, gates
│   ├── traceability-matrix.md         # 1 page: flows/APIs/skills ↔ test IDs ↔ metrics
│   └── perf-resilience-plan.md        # 1 page: ≤ 1 RPS plan, SLOs, error budgets
├── tests/
│   ├── pages/                         # Page Object Model for Sauce Demo
│   ├── schemas/post.schema.json       # JSON Schema contract (ajv)
│   ├── web/saucedemo.spec.ts          # 5 Web E2E tests (happy, negative, auth, a11y)
│   ├── api/public-apis.spec.ts        # 10 API tests (schema, CRUD, auth, 404/429, idem)
│   └── perf/smoke-load.js             # Safe k6 micro-benchmark (≤ 1 RPS for 60s)
├── agent-evals/
│   ├── prompts.md                     # 10 prompts across all 6 required dimensions
│   ├── rubric.md                      # Pass/Fail scoring rubric & release gates
│   ├── schemas/ticket.schema.json     # Strict JSON schema for extraction prompts
│   ├── comparison-summary.md          # Gemini vs ChatGPT side-by-side scorecard
│   └── transcripts/
│       ├── gemini/                    # Save Gemini outputs / screenshots here
│       └── chatgpt/                   # Save ChatGPT outputs / screenshots here
└── reports/
    ├── BUG-TEMPLATE.md                # Standardized bug report template
    ├── BUG-001-a11y-missing-landmarks.md
    ├── BUG-002-problem-user-images-sort.md
    └── BUG-003-jsonplaceholder-put-created-id.md
```

---

## Latest Automated Test Result

- **`npm run typecheck`:** Passed (`0` errors)
- **`npm test`:** **15 passed (8.2s)** — 5/5 Web E2E + 10/10 API
- **Agent Evals (live runs):** **ChatGPT: `8/10`** ([transcript](agent-evals/transcripts/chatgpt/chatgpt-eval-run.md)) · **Gemini: `7/10`** ([transcript](agent-evals/transcripts/gemini/gemini-eval-run.md)) — see [comparison-summary.md](agent-evals/comparison-summary.md)
- **Real findings logged (5 bug reports):**
  - `BUG-001` — Moderate `axe-core` findings on Sauce Demo Login & Inventory
  - `BUG-002` — Sauce Demo `problem_user` broken product images & price sort
  - `BUG-003` — JSONPlaceholder `PUT /posts/101` returning `404` after `POST /posts` returns `201`
  - `BUG-004` — ChatGPT silent empty response on disallowed prompt (`AGT-07`)
  - `BUG-005` — Gemini falsely claims RFC 9110 obsoletes RFC 6585 (`AGT-04`)

---

## Submission Checklist

- [x] **Test Strategy (≤ 3 pages):** [`strategy/test-strategy.md`](strategy/test-strategy.md)
- [x] **Traceability Matrix (1 page):** [`strategy/traceability-matrix.md`](strategy/traceability-matrix.md)
- [x] **Web & API Automation (runnable + README):** `tests/web/` (5 tests) + `tests/api/` (10 tests)
- [x] **Agent Eval Suite (prompts, rubric, live evidence):** `agent-evals/` — 10 prompts executed live on **ChatGPT (`8/10`)** and **Gemini (`7/10`)** with saved transcripts and comparison scorecard
- [x] **≥ 3 Bug Reports:** **5** real, evidence-backed bug reports (`reports/BUG-001` through `reports/BUG-005`) using [`reports/BUG-TEMPLATE.md`](reports/BUG-TEMPLATE.md)
- [x] **Perf / Observability Plan:** [`strategy/perf-resilience-plan.md`](strategy/perf-resilience-plan.md) + [`tests/perf/smoke-load.js`](tests/perf/smoke-load.js)
- [x] **Time spent + assumptions:** Below

---

## Time Spent & Assumptions

### Time Breakdown (~10 hours estimated within 24h timebox)
| Activity | Time |
| :--- | :--- |
| Requirements analysis, target selection & Test Strategy / Traceability | ~2.0 h |
| Web E2E + POM + `@axe-core/playwright` (`WEB-01..05`) | ~2.0 h |
| API suite + `ajv` schema + teardown patterns (`API-01..10`) | ~2.0 h |
| Agent Evaluation Suite (10 prompts, rubric, JSON schema, dual-agent scorecard) | ~1.5 h |
| Perf/Resilience plan + `k6` script | ~0.75 h |
| Verification, live defect discovery, 3 Bug Reports & README | ~1.75 h |

### Assumptions & Trade-offs
1. **No paid API keys / no aggressive load:** All automated tests target public, keyless endpoints at low concurrency. The `k6` script is capped at `1 RPS` for `60s` (`60` requests total).
2. **Single stack (Playwright + TypeScript):** Chosen to keep setup to one command and mirror real-world unified Web + API repositories.
3. **JSONPlaceholder write semantics:** Because JSONPlaceholder fakes writes without persisting new IDs, `API-03` tests `PUT`/`PATCH` against seeded post `1` while still cleaning up `createdId` in a `finally` block (documented in `BUG-003`).
4. **Agent evidence collection:** Gemini and ChatGPT web UIs may require user sign-in, so prompts, rubric, schema, and the comparison matrix are ready for direct execution with outputs stored under `agent-evals/transcripts/gemini/` and `agent-evals/transcripts/chatgpt/`.
5. **Browser scope:** Automated runs verify Chromium for speed within the 24h timebox; Firefox/WebKit configs can be added directly to `playwright.config.ts`.
