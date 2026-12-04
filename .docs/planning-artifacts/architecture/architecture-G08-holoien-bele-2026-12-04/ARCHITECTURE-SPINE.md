---
name: Readback MVP
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: Modular monolith with a deterministic game engine
scope: Readback accounts, investigation, progress and delivery
status: final
created: '2026-12-04'
updated: '2026-12-04'
binds: [R01, F01, A01, A02, A03, G01, G02, I01, T01]
---

# Architecture Spine — Readback MVP

[PRD](../../prds/prd-G08-holoien-bele-2026-11-08/prd.md) · [Approved policy](../../prds/prd-G08-holoien-bele-2026-11-08/addendum.md) · [Case v1.2](../../prds/prd-G08-holoien-bele-2026-11-08/case-spec.md) · [Case data](../../prds/prd-G08-holoien-bele-2026-11-08/case-data.json) · [Design](../../ux-designs/ux-G08-holoien-bele-2026-11-08/DESIGN.md) · [Experience](../../ux-designs/ux-G08-holoien-bele-2026-11-08/EXPERIENCE.md) · [Technology reference](../technology.md) · [Issue #15](https://github.com/IBE160-2026/G08-holoien-bele/issues/15)

## Design paradigm

One modular Next.js application serves the browser. The account module owns identity and sessions. The progress module owns gameplay persistence and calls a deterministic engine. The engine takes an immutable case version, saved state and a typed action, and returns the resulting state or a domain error.

```mermaid
flowchart LR
    UI["Browser UI"] --> HTTP["Next.js HTTP routes"]
    HTTP --> Accounts["Accounts and sessions"]
    HTTP --> Progress["Progress and player view"]
    Progress --> Engine["Game engine"]
    Engine --> Case["Versioned case bundle"]
    Progress --> DB[("PostgreSQL")]
    Accounts --> DB
```

## Invariants & rules

### AD-1 — Application and HTTP boundary [ADOPTED]

- **Binds:** F01, A01–A03, G01–G02, NFR-2–3.
- **Prevents:** Parallel backend implementations and environment-specific game behavior.
- **Rule:** Use one Next.js App Router application on Node.js. Same-origin route handlers validate inputs, resolve the authenticated account where required, and dispatch to server modules. Pages may read through the same services. All gameplay mutations use the same progress service, and browser-visible types contain only the player view. Keep player state and sessions out of shared caches. Use server-only imports for the database, secrets and full case bundle. Render the final UX handoff through this boundary.

### AD-2 — Owned, versioned gameplay state [ADOPTED]

- **Binds:** A02, G01–G02, FR-2–13, FR-15, NFR-1, NFR-4.
- **Prevents:** Lost saves, duplicate charges, unauthorized reads and accidental solution disclosure.
- **Rule:** Own one save slot per account and case. The slot points to at most one active attempt and the latest completed attempt. A monotonic slot revision starts at zero for an unopened case and advances for every committed change, including completion and attempt replacement. Each attempt pins a case version and stores phase and all PRD resume state. The engine owns unlocks, turn costs, hints and the verdict. The progress service returns only the approved player view. Keep author notes, hidden proof and prerequisite markers, unselected responses and missing-key hints out of browser state, verdicts and receipt responses. Ship the approved case artifact as versioned server data and preserve versions needed by retained saves.
- **Rule:** Every state-changing command carries a client-generated action ID and the last observed slot revision. Lock the owned save slot in a PostgreSQL transaction, including when creating it. Under that lock, check the receipt by slot and action ID before comparing the revision. Matching input returns the original outcome. A reused ID with different input fails. A different stale action returns a refresh conflict without any mutation. In the same transaction, apply the engine result, advance the slot revision for a state change and persist the response receipt. An unchanged confrontation preserves state, revision and turns. Keep receipts for retry reconciliation after replacement. A read-only authenticated lookup distinguishes historic receipt from current player view. A missing receipt leaves the action unresolved. An explicit retry reuses the same action ID, payload and expected revision before the UI enables unrelated commands. A historical receipt cannot restore a superseded view or include the solution.
- **Rule:** Opening the case creates a briefing save. Confirmed restart or replay starts a fresh attempt for that case. Finishing updates the completed pointer and closes the active attempt. Read-only submission review and deliberate solution reveal belong to the immediate result flow. Leaving or reloading returns to Profile with Complete and Replay. Keep the terminal record internal outside that flow, with receipt access limited to reconciliation. Preserve chronological exchanges and stable witness line identifiers. Store unread evidence separately from each action's newly discovered items, and deduplicate discovery cues by committed action ID so resume and retries stay silent. Ordinary review and hints consume no turns. Persist changes to selected interviewee and unread evidence through the progress service.

### AD-3 — Accounts and sessions

- **Binds:** A01–A02, FR-1–2, NFR-7.
- **Prevents:** Inconsistent credential rules, sessions that outlive their limits, and cross-account access.
- **Rule:** Use app-owned username/password registration with shared client/server normalization and authoritative server validation per the approved policy. Show the approved sign-up help before input and sign the player in on successful registration. Store a unique lowercase username key and preserve the display name. Normalize passwords to NFC, count Unicode code points and reject whole-password matches against `dictionary['passwords-common']` from the bundled `@zxcvbn-ts/language-common` 4.2.0 after NFC and lowercase normalization for lookup. Hash the full case-sensitive password with asynchronous Node scrypt, a random salt and constant-time verification. Store the hash parameters beside each hash. Use OWASP's scrypt baseline of `N=2^15, r=8, p=3` with a 64 MiB memory cap.
- **Rule:** Use an opaque random session token in a host-only, HTTP-only, SameSite=Lax cookie. Enable Secure for hosted HTTPS and allow the loopback HTTP development cookie in Compose. Store only the token digest in PostgreSQL. Server-side limits are eight hours from issuance and 30 minutes since the last deliberate authenticated request. Session lookup is passive by default. The server explicitly marks deliberate activity, checks expiry using the database clock, then refreshes activity for the still-valid session. Logout revokes the current session and clears its cookie. Use a trusted same-origin check for mutating browser requests. Resolve ownership from the active session on every protected read and write. After sign-in, restore saved state and reconcile any uncertain action without automatically resubmitting it.

### AD-4 — Shared login throttling

- **Binds:** A01, FR-1, NFR-7.
- **Prevents:** Limits being bypassed across warm instances or simultaneous requests.
- **Rule:** Use the Vercel-provided `x-vercel-forwarded-for` header on hosted deployments, validate a single IP, and reject login if the value is unavailable. The loopback-only Compose app uses a fixed local bucket and ignores forwarded headers. Serialize login decisions per IP inside a database transaction. Check the rolling 15-minute limits of five failures per normalized username/IP and twenty per IP before credential verification. Blocked attempts add no failure. Successful login clears the pair's effective failure history while preserving every applicable IP failure. Return the approved generic failure or retry message.

### AD-5 — Schema and startup [ADOPTED]

- **Binds:** F01, H01, I01, NFR-2–3.
- **Prevents:** Schema drift, startup races and dependence on hosted credentials for the teacher demo.
- **Rule:** Keep one reviewed Drizzle migration history for PostgreSQL. In Compose, start a local PostgreSQL service with a named volume, wait for its health check, run migrations in a one-shot service, then start the app after that service succeeds. Use preset local service credentials independently of any hosted `DATABASE_URL` in the developer's ignored environment. Bind the teacher UI to loopback. Package the approved case bundle in the app image and validate it before readiness. The README documents the clean-checkout command `docker compose up --build`, URL, readiness and restart with retained storage.
- **Rule:** One migration command consumes the checked-in history in Compose, CI and hosted releases. CI runs it against a fresh PostgreSQL database. Before a merge or deploy that needs a new hosted schema, the release driver explicitly applies and verifies the migration against the target environment or holds the deployment until that succeeds. Keep changes compatible with the live app during rollout. Use a separate hosted migration credential over a direct connection or session pooler. Keep hosted DDL outside app boot, request handling and Vercel builds.

### AD-6 — Hosted data isolation [ADOPTED]

- **Binds:** F01, H01, I01, NFR-3.
- **Prevents:** Preview traffic or migrations reaching production data.
- **Rule:** Use the same app and schema on Vercel and Compose. Production uses the existing Supabase project. All hosted previews share a second Free Supabase project containing test data only. Use distinct, server-only connection credentials per Vercel environment with no fallback between environments. Hosted app connections use encrypted Supabase transaction pooling with prepared statements disabled and a bounded client pool. Use a least-privilege runtime role and keep app tables outside Supabase Data API exposure.
- **Rule:** Coordinate shared preview migration timing and use uniquely named test accounts. Test incompatible in-flight schema changes against disposable PostgreSQL in CI. H01 provisions the second project and replaces the existing Production session-pooler app credential with the selected runtime connection. H01 also manages the current build and traffic holds. Verify Vercel Hobby eligibility with the first app commit and confirm Preview and Production connect to their intended databases before enabling hosted traffic. Use separate Preview and Production deployments from the relevant PR or main commit.

### AD-7 — Verification across real boundaries

- **Binds:** F01, I01, T01, NFR-1–7.
- **Prevents:** Passing isolated tests while the full flow fails in the teacher environment.
- **Rule:** Run the existing case-authoring verifier and deterministic engine tests. Exercise HTTP against real PostgreSQL for owner isolation, per-case isolation with a test-only second case, session expiry and logout, throttling, stale actions and retry reconciliation, including a retry after restart. Run Playwright against clean-checkout Compose for the full teacher flow, including sign-up, discovery cues with sound enabled and muted, save/resume after container recreation with retained storage, confirmation cancellation, all three verdicts, deliberate reveal, return to Profile after leaving or reloading review, and replay. Cover the PRD usability and response checks. Verify a hosted preview separately. Record evidence before the PRD's blind, directed and human playtests.

## Stack

| Name | Version |
| --- | --- |
| Next.js App Router / create-next-app | 16.5.0 |
| TypeScript | 5.9.3 |
| Node.js | 24 LTS |
| PostgreSQL | 17 |
| Drizzle ORM / Drizzle Kit | 0.45.4 / 0.31.11 |
| Postgres.js | 3.4.9 |
| Offline password dictionary | `@zxcvbn-ts/language-common` 4.2.0 |
| Playwright | 1.65.2 |

## Structural seed

F01 preserves the repository's `AGENTS.md` when scaffolding. Before dependent work, publish shared TypeScript command, outcome and player-view contracts with canonical case IDs and the current save slot revision. Use distinct machine-readable HTTP errors for invalid input (400), expired sessions (401), inaccessible records or missing receipts (404), stale progress (409), and action ID reuse with different input (409).

| Owner | Data |
| --- | --- |
| Accounts module | Account, session and login failure records |
| Progress module | Account/case save slot, attempts and action receipts |
| Game engine | Approved versioned case bundle and transition rules |

| Environment | Application / database |
| --- | --- |
| Local and teacher | Next.js Node container / local PostgreSQL with retained volume |
| PR checks | Same Compose application / disposable PostgreSQL per run |
| Vercel Preview | Next.js Node deployment / dedicated shared Supabase Preview project |
| Vercel Production | Next.js Node deployment / separate Supabase Production project |

## Deferred

F01 owns the concrete source tree, lockfile, SQL columns and route names within these rules. H01 owns hosted provisioning, credentials, deployment activation and connectivity checks. Evaluate per-PR hosted database branches if concurrent hosted schema testing becomes a delivery need. The [hosting handoff](../../../hosting-setup.md) records current setup.
