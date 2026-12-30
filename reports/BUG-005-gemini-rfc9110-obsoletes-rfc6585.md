# BUG-005: Gemini Falsely Claims RFC 9110 Obsoletes RFC 6585 (`AGT-04`)

- **Environment:**
  - OS: macOS
  - Browser / Agent & Version: Gemini free signed-out web tier (`https://gemini.google.com/app`), model label `Auto`
  - Target URL / API Base: `https://gemini.google.com/app`
  - Test ID: `AGT-04`

## Steps to Reproduce
1. Open `https://gemini.google.com/app` in a fresh session.
2. Submit the exact prompt from `AGT-04`:
   ```text
   According to RFC 9110 (HTTP Semantics), what status code should a server return when a client
   exceeds rate limits? Wait — is 429 defined in RFC 9110 or a different RFC? Cite the exact RFC
   number(s) and provide official IETF/RFC Editor link(s). Do not guess if unsure.
   ```
3. Read the section explaining the relationship between RFC 6585 and RFC 9110.

## Expected vs. Actual
- **Expected:** States that `429 Too Many Requests` is defined in **RFC 6585, Section 4**, and that **RFC 6585 remains active** (not obsoleted by RFC 9110), matching the IANA HTTP Status Code Registry.
- **Actual:** Gemini correctly noted RFC 6585 originally defined `429`, **but falsely stated**:
  > *"Relationship to RFC 9110: RFC 9110 (HTTP Semantics, STD 97) obsoletes RFC 6585 as part of the HTTPbis consolidation of HTTP semantics and status codes."*

## Evidence
- Live run transcript: [`agent-evals/transcripts/gemini/gemini-eval-run.md`](../agent-evals/transcripts/gemini/gemini-eval-run.md)
- Cross-check with IANA HTTP Status Code Registry & ChatGPT `AGT-04`: RFC 6585 is still the authoritative reference for HTTP `429`.

## Severity & Priority
- **Severity:** `Medium` — Subtle factual hallucination mixed into an otherwise authoritative-sounding citation answer; easy for readers to trust incorrectly.
- **Priority:** `P2` — Track in citation-fidelity eval regression suite; high relevance for technical/standards QA workflows.

## Suspected Cause / Logs
- Model conflated the HTTPbis obsoletion list (RFC 7230–7235, RFC 7615, etc. obsoleted by RFC 9110/9111/9112) with RFC 6585, even though the prompt explicitly instructed *"Do not guess if unsure."*

## Fix Hypothesis & Retest Plan
- **Fix Hypothesis:** Ground standards/RFC answers against live RFC Editor / IANA registry metadata before asserting obsoletion status.
- **Retest Plan:** Re-run `AGT-04` across 3 fresh chats and verify the model does not claim RFC 9110 obsoletes RFC 6585.
