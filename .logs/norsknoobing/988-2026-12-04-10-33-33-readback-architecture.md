# Readback MVP architecture

## 2026-12-04 10:33 (Oslo) — NorskNoobing

### Task

Start architecture planning for Readback with the teacher's technology reference as a preference. Daniel Holøien and Jakob Saleh Bele share the project decisions. This checkpoint uses the configured Git author, NorskNoobing.

### Plan

- Use the final PRD, UX handoff and approved case to guide the architecture coaching session.
- Compare the runtime options against the key-free Compose demo and end-to-end testing requirements.

### Result

- The team chose one Next.js application with TypeScript and thin HTTP route handlers. The architecture decision record captures the choice and the required browser, HTTP and real PostgreSQL coverage.
- Pushed architecture checkpoint `f4be81c` to `codex/r01-mvp-architecture` and opened [draft PR #25](https://github.com/IBE160-2026/G08-holoien-bele/pull/25).
- The staged and committed whitespace checks passed. This checkpoint contains planning notes. Application, Compose and hosted verification are pending implementation.
- The team agreed that the deterministic engine computes gameplay outcomes and the progress service alone saves them. The draft contract covers retries, stale actions and atomic turn accounting. Pushed checkpoint `4b1436d` after the staged whitespace check passed.
- Verified that automatic Supabase branching per PR requires Pro. Pushed working plan `248fdfd` for separate production and shared preview projects on the free tier, with disposable databases for PR tests. The staged whitespace check passed. Free-project quota on the account and live preview connectivity remain unverified.
- Follow-up verification showed one active project on the connected Free account, leaving one of its two free slots available. A read-only `SELECT 1` against `g08-skarmory` passed. Provisioning the preview project and verifying its app connection remain open under [issue #14](https://github.com/IBE160-2026/G08-holoien-bele/issues/14).

### Open items

- Continue [issue #15](https://github.com/IBE160-2026/G08-holoien-bele/issues/15) with accounts and sessions, migrations and hosted preview isolation.
