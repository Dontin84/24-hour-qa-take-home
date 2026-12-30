# BUG-003: `PUT /posts/101` Returns `404` Immediately After `POST /posts` Returns `201` with `id: 101`

- **Environment:**
  - OS: macOS
  - Browser / Agent & Version: Node.js `fetch` / Playwright `APIRequestContext`
  - Target URL / API Base: `https://jsonplaceholder.typicode.com`
  - Test ID: `API-03` (discovered during CRUD lifecycle design)

## Steps to Reproduce
1. Send `POST https://jsonplaceholder.typicode.com/posts` with JSON body `{"title":"x","body":"y","userId":1}`.
2. Note the response: HTTP `201` with `{"id": 101, ...}`.
3. Immediately send `PUT https://jsonplaceholder.typicode.com/posts/101` with JSON body `{"id":101,"title":"x","body":"y","userId":1}`.

## Expected vs. Actual
- **Expected:** In a standard REST API with read-after-write consistency, updating a resource `id` just returned by `201 Created` returns `200 OK` with the updated object.
- **Actual:** `PUT /posts/101` returns HTTP `404 Not Found` with empty body `{}`.

## Evidence
Live response captured via `fetch`:
```text
PUT /posts/101 status: 404 body: {}
```

## Severity & Priority
- **Severity:** `Medium` — Breaks automated CRUD chains that assume newly created IDs are addressable; expected quirk for JSONPlaceholder's stateless mock backend, but a real bug if observed on a production API.
- **Priority:** `P2` — Document clearly for test authors and verify against a real persistence layer in staging.

## Suspected Cause / Logs
- JSONPlaceholder intentionally fakes `POST`/`PUT`/`PATCH`/`DELETE` responses without mutating its static backing dataset (`id` `1–100`), so ID `101` never exists for subsequent requests.

## Fix Hypothesis & Retest Plan
- **Fix Hypothesis:** For a real backend, persist the created record before returning `201 Created` so subsequent `GET`/`PUT`/`PATCH`/`DELETE` on the returned `id` succeed. In this take-home suite, `API-03` executes `PUT`/`PATCH` against seeded resource `1` and always calls `DELETE` on `createdId` in `finally`.
- **Retest Plan:** Against a stateful staging API, re-enable chained `POST -> GET -> PUT -> PATCH -> DELETE` using the dynamically returned `createdId` and assert `200` on every step followed by `404` after `DELETE`.
