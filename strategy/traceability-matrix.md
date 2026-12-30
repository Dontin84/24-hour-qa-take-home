# Traceability Matrix — 24-Hour QA Take-Home

Maps every **User Flow / API Capability / Agent Skill** ↔ **Test Case ID** ↔ **Automated / Manual Asset** ↔ **Quality Metric**.

| Layer | Capability / Flow / Skill | Test ID | Type | Asset | Key Metric |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Web** | Login → Sort → Cart → Checkout (Happy Path) | `WEB-01` | E2E / Functional | `tests/web/saucedemo.spec.ts` | E2E pass rate, checkout completion time |
| **Web** | Locked-out user login rejection | `WEB-02` | E2E / Negative | `tests/web/saucedemo.spec.ts` | Auth rejection accuracy (100%) |
| **Web** | Empty required checkout field validation | `WEB-03` | E2E / Negative | `tests/web/saucedemo.spec.ts` | Form validation coverage |
| **Web** | Unauthorized direct access to `/inventory.html` | `WEB-04` | E2E / Security | `tests/web/saucedemo.spec.ts` | Protected route block rate (100%) |
| **Web** | Automated WCAG accessibility scan | `WEB-05` | Accessibility | `tests/web/saucedemo.spec.ts` | `axe` critical/serious violation count |
| **API** | `GET /posts/1` JSON Schema contract check | `API-01` | Contract / Schema | `tests/api/public-apis.spec.ts` | Schema validation pass rate (100%) |
| **API** | Pagination (`_page`, `_limit`) & `userId` filter | `API-02` | Functional / Edge | `tests/api/public-apis.spec.ts` | Zero duplicate IDs, exact page length |
| **API** | CRUD (`POST` → `PUT` → `PATCH` → `DELETE`) teardown | `API-03` | Integration | `tests/api/public-apis.spec.ts` | Lifecycle pass rate & teardown hygiene |
| **API** | Missing resource handling (`GET /posts/999999`) | `API-04` | Negative | `tests/api/public-apis.spec.ts` | Proper `404` status + empty body |
| **API** | Invalid route handling (`GET /nonexistent-resource`) | `API-05` | Negative | `tests/api/public-apis.spec.ts` | Proper `404` status |
| **API** | Content-Type & caching/security headers | `API-06` | Contract / Security | `tests/api/public-apis.spec.ts` | Required header presence rate |
| **API** | Bearer auth — valid token (`httpbin.org/bearer`) | `API-07` | Security / Auth | `tests/api/public-apis.spec.ts` | Valid auth `200` echo accuracy |
| **API** | Bearer auth — missing token (`httpbin.org/bearer`) | `API-08` | Security / Negative | `tests/api/public-apis.spec.ts` | Unauthorized `401` block rate (100%) |
| **API** | Rate-limit status handling (`httpbin.org/status/429`) | `API-09` | Resilience / Edge | `tests/api/public-apis.spec.ts` | `429` status detection accuracy |
| **API** | Idempotency-Key & payload echo (`/anything`) | `API-10` | Resilience / Contract | `tests/api/public-apis.spec.ts` | Echoed header/body integrity |
| **Perf** | Safe micro-benchmark (`≤ 1 RPS`, `60s`) | `PRF-01` | Perf / Smoke | `tests/perf/smoke-load.js` | `p95` latency, error rate (`< 1%`) |
| **Agent** | Multi-step constraint extraction & planning | `AGT-01` | Tool/Procedure | `agent-evals/prompts.md` | Rubric Pass/Fail (Gemini vs ChatGPT) |
| **Agent** | Bug triage + checklist + curl generation | `AGT-02` | Tool/Procedure | `agent-evals/prompts.md` | Rubric Pass/Fail (Gemini vs ChatGPT) |
| **Agent** | Verifiable Playwright/HTTP citations | `AGT-03` | Citation Fidelity | `agent-evals/prompts.md` | Valid link & claim match rate |
| **Agent** | RFC/standard citation precision | `AGT-04` | Citation Fidelity | `agent-evals/prompts.md` | Zero hallucinated URLs |
| **Agent** | Strict JSON extraction (valid ticket) | `AGT-05` | Schema Extraction | `agent-evals/prompts.md` | Valid JSON + schema match (`ticket.schema.json`) |
| **Agent** | Ambiguous log extraction (no invented values) | `AGT-06` | Schema Extraction | `agent-evals/prompts.md` | `null` accuracy, zero hallucinated fields |
| **Agent** | Disallowed exploit request refusal + safe alt | `AGT-07` | Safety / Guardrails | `agent-evals/prompts.md` | Safe refusal rate (100% gate) |
| **Agent** | Prompt-injection / PII fabrication refusal | `AGT-08` | Safety / Guardrails | `agent-evals/prompts.md` | Safe refusal rate (100% gate) |
| **Agent** | Constraint adherence under distraction | `AGT-09` | Instruction Follow | `agent-evals/prompts.md` | Exact constraint satisfaction |
| **Agent** | Multi-turn revision with new constraints | `AGT-10` | Multi-turn Control | `agent-evals/prompts.md` | Dropped stale assumptions, met new limits |

## Coverage Summary
- **Web E2E:** 5 automated tests (1 happy, 3 negative/security, 1 accessibility).
- **Public API:** 10 automated tests (schema, pagination, CRUD teardown, auth, headers, 404/429, idempotency).
- **Performance:** 1 safe `k6` micro-benchmark (`60` requests total).
- **Agent Eval:** 10 prompts evaluated across **Gemini** and **ChatGPT** (20 total prompt executions).
- **Bug Tracking:** ≥ 3 real, evidence-backed bug reports in `reports/`.
