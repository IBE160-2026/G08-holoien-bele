# Shared team work and ownership

Initial allocation approved by the user on 2026-11-08. This is a capability-level plan, not a substitute for the approved PRD, UX, architecture or implementation stories. Update task/branch/PR/status here as work starts and finishes; do not infer that an assignment makes a blocked task ready.

## People and working agreement

- **Daniel Holøien:** accounts, sessions, per-case progress, completion and replay, including their UI, backend and tests.
- **Jakob Saleh Bele:** interrogation, turn accounting, evidence, hints and verdicts, including their UI, backend and tests.
- The other person is the suggested review buddy; a second-person approval is optional and does not block a ready merge. Each person owns one development task at a time. Implement a small complete feature slice, not a private layer the other person cannot understand.
- UX, architecture, API/data contracts, integration and reflection are joint decisions with a named driver. The driver maintains the artifact; both agree on decisions affecting both feature areas.

The user reports that brief/PRD decisions were discussed together through Discord screenshare. Record them as joint decision work; exact meeting dates/durations were not supplied. For future pair sessions, log participants, driver, decisions and each person's contribution. Git authorship remains the actual committer; add co-author trailers only with confirmed identities. Do not manufacture equal hours or commit authors.

## Task register

Statuses: `ready`, `needs-input`, `blocked`, `in-progress`, `review`, `done`. `done` requires a merged PR and accepted evidence, not merely a pushed branch. Named allocation is approved; story boundaries and implementation file paths will be finalized after UX/architecture.

| ID | Deliverable / boundary | Owner / driver | Optional review buddy | Status and dependency |
|---|---|---|---|---|
| C01 | Collaboration policy, agent routing, PR template and protection setup guide | Daniel | Jakob | done on landing — [PR #1](https://github.com/IBE160-2026/G08-holoien-bele/pull/1); user-directed merge after local checks, with optional second-person review |
| C02 | Enable and verify GitHub protection for `main` using the guide; coordinate with repository admin/teacher if permissions require it | Daniel | Jakob | blocked — C01 merge/admin access; settings not changed by C01 |
| C03 | Document Docker Compose as the primary development and teacher evaluation path in project guidance and BMAD workflows (NFR-2/NFR-3) | Daniel | Jakob | done on landing — [PR #8](https://github.com/IBE160-2026/G08-holoien-bele/pull/8); Markdown links, diff and BMAD override resolution checked |
| H01 | Provision free hosting/database accounts and record deployment prerequisites; keep architecture/schema work in R01/F01 | Daniel | Jakob | in-progress — Vercel Hobby project and GitHub/main link created November 29; Production DATABASE_URL Secret configured; two unintended Git deployments observed, so an Ignored Build Step now holds new builds. Daniel paused Production traffic. All three old Production URLs returned HTTP 503 DEPLOYMENT_PAUSED for the tested paths. Supabase restored to ACTIVE_HEALTHY on November 30. Daniel's existing local DATABASE_URL passed a read-only query over TLS. Prior local connection/shared-access evidence is in merged PRs #2/#3. App configuration, preview isolation and first deployment remain pending. Setup: [PR #4](https://github.com/IBE160-2026/G08-holoien-bele/pull/4); [setup record](hosting-setup.md) |
| U01 | Complete DESIGN.md/EXPERIENCE.md and relevant screen references; jointly decide name, visual direction and interview information hierarchy | Daniel (joint decisions) | Jakob | done on landing — UX handoff finalized for Readback / The North Quay File — [ten SVG concepts](planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/concepts/index.html) in [PR #10](https://github.com/IBE160-2026/G08-holoien-bele/pull/10) from C05; Chrome checked 220 views for text overflow/overlap; Ordrett selected for refinement; [interview prototype](planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/ordrett/index.html) updated for an unguided three-interviewee playtest with player-selected evidence; neutral evidence wording approved in case v1.1 |
| R01 | Architecture and shared contracts: framework/auth, data model, engine/progress interface, migrations, sessions, atomicity/idempotency, local Compose/PostgreSQL startup and persistence, Vercel/Supabase and preview data | Jakob (joint decisions) | Daniel | ready for architecture planning using the final UX inputs; record decisions before dependent coding |
| S01 | Break approved PRD/UX/architecture into small ready stories with FR/NFR acceptance criteria and owners | Daniel (joint planning) | Jakob | blocked — U01/R01 |
| F01 | Establish agreed app skeleton, clean-checkout Compose startup with migrations and case data, shared interfaces and meaningful PR CI. Document the local setup in the README and include the existing case check plus framework and Compose checks in CI | Jakob | Daniel | blocked — R01/S01; prerequisite for parallel app features |
| A01 | Registration/login/logout, visible sign-up constraints, expiry and throttling: complete UI/backend/tests (FR-1, NFR-7) | Daniel | Jakob | blocked — U01/R01/F01 |
| G01 | Case loader and deterministic engine: questions, unlocks, evidence, turns, hints and verdict rules with tests (FR-5–FR-10, FR-12, FR-15, NFR-4) | Jakob | Daniel | blocked — R01/F01; approved case v1.2 available |
| A02 | Owned persistence, autosave/resume, confirmed restart, per-case completion and replay, including UI/backend/tests (FR-2–FR-4) | Daniel | Jakob | blocked — A01 and agreed engine/progress contract; integrate G01 |
| G02 | Investigation/accusation/results experience and deliberate reveal, including UI/backend/tests (FR-5–FR-13/FR-15) | Jakob | Daniel | blocked — U01/G01 and A02 integration interface |
| A03 | Landing, briefing/rules, player navigation and agreed shared presentation components (FR-14 and U01) | Daniel | Jakob | blocked — U01/F01; coordinate shared components before G02 |
| I01 | Integrate slices and rehearse teacher evaluation from a clean checkout using the README. Verify key-free Compose startup and core play, ownership isolation, duplicate/stale action handling and saves after restart with retained storage. Verify the hosted preview separately | Daniel (joint execution) | Jakob | blocked — A02/G02/A03; use full FR/NFR checks |
| T01 | Six blind + six directed starting agent sessions and verified fixes/reruns, then three uncoached human sessions. Collect pre-reveal verdict explanations, revise the affected control, cue, interaction or wording when confusion recurs, and retest | Jakob (joint execution) | Daniel | blocked — I01; use the PRD's SM-3 criteria and test the other person's area too |
| D01 | Group reflection and evidence trail, citing shared decisions and each person's implementation/review work | Daniel (joint writing) | Jakob | ready — collect evidence continuously; final conclusions depend on T01 |
| C04 | Update the submission deadline in the active planning docs, clarify PRD requirements and document human playtest follow-up | Daniel | Jakob | done on landing — [PR #9](https://github.com/IBE160-2026/G08-holoien-bele/pull/9); deadline, requirement IDs and links checked |
| C06 | Audit branches, preserve unpublished session logs and retire stale branches | Daniel | Jakob | review — three merged local branches and the C05 remote branch retired. [PR #12](https://github.com/IBE160-2026/G08-holoien-bele/pull/12) preserved Jakob’s three dated logs with their original authorship. The files were verified on `main` before the three source branches were retired. Cleanup record in [PR #11](https://github.com/IBE160-2026/G08-holoien-bele/pull/11). |

## Ready-task record

C05 — Jakob (git: korok2): share Impeccable 4.12.0 in `.agents/skills/impeccable` for both contributors. Scope: tooling installation and its record; no UX decisions or U01 ownership changes. Acceptance: 69 skill files verified against the personal installation, with upstream license and notices included; achieved with Impeccable 4.12.0 on 2026-11-30. No application tests apply. Status: done; the tip `86cbe2d` landed through [PR #10](https://github.com/IBE160-2026/G08-holoien-bele/pull/10). The remote branch `codex/c05-impeccable-setup` was retired on 2026-12-03. No dependencies.

Before moving a story to `in-progress`, record its objective, acceptance/FR IDs, owner, optional review buddy, dependencies, affected area, branch and expected tests. Keep its PR link, actual test results, blocker and next action current. Both can amend allocations by agreement; record the change before simultaneous editing starts.

Until a separate task tracker is adopted, confirm new claims with the teammate on Discord and link the draft PR. An unmerged branch edit is not yet reflected in `main`'s copy of this register; use the draft PR for live progress and coordinate register edits. Do not maintain an independent personal assignment list with different owners.

## Shared-file coordination

- Architecture establishes the engine/progress API and state/error contracts before parallel coding. Do not silently change the other slice's interface.
- Jakob coordinates shared schema/migration ordering, dependency manifests/lockfiles, Compose and CI. Daniel requests needed changes or agrees a bounded edit before touching those hotspots. This is edit coordination, not authority to change product decisions.
- Daniel coordinates the app shell, shared presentation components and UX contracts. Jakob agrees shared-component changes before editing those hotspots.
- Case facts/dialogue/hints are frozen in approved version 1.2. A case change requires a recorded content decision and revalidation, not a developer's convenience fix.
- This register has one task driver at a time; avoid concurrent branch edits to the same rows. PR descriptions can carry progress details until the next coordinated register update.

## Review, milestones and dates

Follow [CONTRIBUTING.md](../CONTRIBUTING.md). The owner self-reviews the final PR state and verifies acceptance evidence. Ask the review buddy for another perspective when useful, especially for shared or risky changes; do not wait for mandatory approval. Pairing/review contributions are recorded honestly. Do not use another account or pretend that an agent review is someone else's sign-off.

The original internal target for a near-complete product was 21 November 2026. Code/functionality and the group reflection are due **15 December 2026 at 15:00 (Oslo time)**. Weekly hours remain open. If capacity threatens submission, agree on scope changes as a team. Every feature owner supplies test evidence and integrates work throughout development.
