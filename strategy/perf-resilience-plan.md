# Lightweight Performance & Resilience Plan

> **Etiquette Principle:** Never send aggressive load to shared public services. This plan uses a gentle micro-benchmark (`≤ 1 RPS` for `60s` = **60 total requests**) or can be reviewed as a dry-run script without execution.

---

## 1. Benchmark Design

| Parameter | Value | Rationale |
| :--- | :--- | :--- |
| **Target Endpoint** | `GET https://jsonplaceholder.typicode.com/posts/1` | Stateless, read-only, CDN-backed, zero side effects. |
| **Executor** | `constant-arrival-rate` (`k6`) | Deterministic request pacing independent of server latency. |
| **Rate** | `1` request/second (`rate: 1, timeUnit: '1s'`) | Safely below typical public rate limits. |
| **Duration** | `60s` (60 total requests) | Long enough to observe steady-state latency and jitter. |
| **Max VUs** | `2` pre-allocated (`maxVUs: 4`) | Caps concurrency tightly. |
| **Script** | [`tests/perf/smoke-load.js`](../tests/perf/smoke-load.js) | Single self-contained file, zero secrets. |

---

## 2. SLIs, SLOs & Error Budgets

For a production service modeled on this endpoint (monthly rolling 30-day window):

| SLI | SLO Target | Error Budget (30d) | Alert Threshold |
| :--- | :--- | :--- | :--- |
| **Availability** (non-5xx / non-timeout) | `99.9%` | `43.2 min` downtime / `0.1%` failed reqs | Burn rate > 2x over 1h |
| **Latency (p95)** | `< 500 ms` | `< 5%` of requests ≥ 500 ms | `p95 > 500 ms` for 5 consecutive mins |
| **Latency (p99)** | `< 1,000 ms` | `< 1%` of requests ≥ 1,000 ms | `p99 > 1,000 ms` for 5 consecutive mins |
| **Error Rate** (`4xx` unexpected + `5xx`) | `< 1.0%` | `< 1%` of total traffic | `> 1%` over 5m window |

---

## 3. What to Monitor & Resilience Checks

- **RED Metrics (per route):** Rate (RPS), Errors (`4xx`/`5xx`), Duration (p50, p95, p99).
- **Saturation & Downstream Health:** CPU/memory, connection pool usage, cache hit ratio, DNS/TLS handshake time (`http_req_tls_handshaking`).
- **Resilience Behaviors (validated at functional level):**
  - Graceful handling of `429 Too Many Requests` (`API-09`) with exponential backoff + jitter in real clients.
  - Idempotency key propagation (`API-10`) so safe retries do not create duplicate side effects.
  - Strict client timeouts (`< 5s` read timeout) and circuit-breaking after repeated `5xx` responses.

---

## 4. How to Run (Optional)

If `k6` is installed locally:
```bash
k6 inspect tests/perf/smoke-load.js   # Validate script without sending traffic
k6 run tests/perf/smoke-load.js       # Runs 1 RPS for 60s (60 total requests)
```
