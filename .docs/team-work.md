# Shared team work

This register summarizes delivery scope and dependencies. The PRD, UX and architecture define the requirements. [GitHub Issues](https://github.com/IBE160-2026/G08-holoien-bele/issues) tracks live work, blockers and follow-up.

## People and working agreement

Daniel Holøien and Jakob Saleh Bele share equal responsibility for the entire project, from planning and design through implementation, testing and submission. They make all project decisions and write all AI prompts together on Discord over screen share. They completed most of the work using Daniel’s more expensive AI subscription because it allows more usage. This is why Jakob has fewer individual session logs. The logs reflect the account used to record the work. Both participants share the decisions and prompts documented there.

For a task or pull request, the team can choose a driver to handle the branch, follow-up and verification. Both remain responsible for the result. Record both participants in shared sessions, keep Git authorship accurate, and use confirmed contribution details and times.

## Task register

Use `ready`, `needs-input`, `blocked`, `in-progress`, `review` and `done` for delivery checkpoints. Verify the outcome before marking work done. Use the linked issue for current status. Finalize story boundaries and implementation paths after architecture.

| ID | Deliverable / boundary | Status and dependency |
|---|---|---|
| C01 | Collaboration policy, agent routing, PR template and protection setup guide | done on landing — [PR #1](https://github.com/IBE160-2026/G08-holoien-bele/pull/1); user-directed merge after local checks, with optional second-person review |
| [C02](https://github.com/IBE160-2026/G08-holoien-bele/issues/13) | Enable and verify GitHub protection for `main` using the guide; coordinate with the repository admin or teacher if permissions require it | blocked — admin access; C01 has landed |
| C03 | Document Docker Compose as the primary development and teacher evaluation path in project guidance and BMAD workflows (NFR-2/NFR-3) | done on landing — [PR #8](https://github.com/IBE160-2026/G08-holoien-bele/pull/8); Markdown links, diff and BMAD override resolution checked |
| [H01](https://github.com/IBE160-2026/G08-holoien-bele/issues/14) | Provision free hosting/database accounts and record deployment prerequisites; keep architecture/schema work in R01/F01 | in-progress — Vercel Hobby project and GitHub/main link created November 29; Production DATABASE_URL Secret configured; two unintended Git deployments observed, so an Ignored Build Step now holds new builds. Daniel paused Production traffic. All three old Production URLs returned HTTP 503 DEPLOYMENT_PAUSED for the tested paths. Supabase restored to ACTIVE_HEALTHY on November 30. Daniel's existing local DATABASE_URL passed a read-only query over TLS. Prior local connection/shared-access evidence is in merged PRs #2/#3. App configuration, preview isolation and first deployment remain pending. Setup: [PR #4](https://github.com/IBE160-2026/G08-holoien-bele/pull/4); [setup record](hosting-setup.md) |
| U01 | Complete DESIGN.md/EXPERIENCE.md and relevant screen references; jointly decide name, visual direction and interview information hierarchy | done on landing — UX handoff finalized for Readback / The North Quay File — [ten SVG concepts](planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/concepts/index.html) in [PR #10](https://github.com/IBE160-2026/G08-holoien-bele/pull/10) from C05; Chrome checked 220 views for text overflow/overlap; Ordrett selected for refinement; [interview prototype](planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/ordrett/index.html) updated for an unguided three-interviewee playtest with player-selected evidence; neutral evidence wording approved in case v1.1 |
| [R01](https://github.com/IBE160-2026/G08-holoien-bele/issues/15) | Architecture and shared contracts: framework/auth, data model, engine/progress interface, migrations, sessions, atomicity/idempotency, local Compose/PostgreSQL startup and persistence, Vercel/Supabase and preview data | ready for architecture planning using the final UX inputs; record decisions before dependent coding |
| [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16) | Break approved PRD/UX/architecture into small ready stories with FR/NFR acceptance criteria and agree on task drivers | blocked — R01 |
| [F01](https://github.com/IBE160-2026/G08-holoien-bele/issues/17) | Establish agreed app skeleton, clean-checkout Compose startup with migrations and case data, shared interfaces and meaningful PR CI. Document the local setup in the README and include the existing case check plus framework and Compose checks in CI | blocked — R01/S01; prerequisite for parallel app features |
| [A01](https://github.com/IBE160-2026/G08-holoien-bele/issues/18) | Registration/login/logout, visible sign-up constraints, expiry and throttling: complete UI/backend/tests (FR-1, NFR-7) | blocked — U01/R01/F01 |
| [G01](https://github.com/IBE160-2026/G08-holoien-bele/issues/18) | Case loader and deterministic engine: questions, unlocks, evidence, turns, hints and verdict rules with tests (FR-5–FR-10, FR-12, FR-15, NFR-4) | blocked — R01/F01; approved case v1.2 available |
| [A02](https://github.com/IBE160-2026/G08-holoien-bele/issues/18) | Owned persistence, autosave/resume, confirmed restart, per-case completion and replay, including UI/backend/tests (FR-2–FR-4) | blocked — A01 and agreed engine/progress contract; integrate G01 |
| [G02](https://github.com/IBE160-2026/G08-holoien-bele/issues/18) | Investigation/accusation/results experience and deliberate reveal, including UI/backend/tests (FR-5–FR-13/FR-15) | blocked — U01/G01 and A02 integration interface |
| [A03](https://github.com/IBE160-2026/G08-holoien-bele/issues/18) | Landing, briefing/rules, player navigation and agreed shared presentation components (FR-14 and U01) | blocked — U01/F01; coordinate shared components before G02 |
| [I01](https://github.com/IBE160-2026/G08-holoien-bele/issues/19) | Integrate slices and rehearse teacher evaluation from a clean checkout using the README. Verify key-free Compose startup and core play, ownership isolation, duplicate/stale action handling and saves after restart with retained storage. Verify the hosted preview separately | blocked — A02/G02/A03; use full FR/NFR checks |
| [T01](https://github.com/IBE160-2026/G08-holoien-bele/issues/20) | Six blind + six directed starting agent sessions and verified fixes/reruns, then three uncoached human sessions. Collect pre-reveal verdict explanations, revise the affected control, cue, interaction or wording when confusion recurs, and retest | blocked — I01; use the PRD's SM-3 criteria and cross-check the full flow together |
| [D01](https://github.com/IBE160-2026/G08-holoien-bele/issues/21) | Group reflection and evidence trail, citing shared decisions and each person's implementation/review work | ready — collect evidence continuously; final conclusions depend on T01 |
| C04 | Update the submission deadline in the active planning docs, clarify PRD requirements and document human playtest follow-up | done on landing — [PR #9](https://github.com/IBE160-2026/G08-holoien-bele/pull/9); deadline, requirement IDs and links checked |
| C06 | Audit branches, preserve unpublished session logs and retire stale branches | Three merged local branches and the C05 remote branch retired. [PR #12](https://github.com/IBE160-2026/G08-holoien-bele/pull/12) preserved Jakob’s three dated logs with their original authorship before the source branches were retired. [PR #11](https://github.com/IBE160-2026/G08-holoien-bele/pull/11) records the cleanup. |
| C07 | Move actionable follow-up to GitHub Issues and document shared responsibility and AI collaboration | Ten open items migrated. [PR #23](https://github.com/IBE160-2026/G08-holoien-bele/pull/23) records the policy changes, checklist removal and merge verification. |

## Ready-task record

C05 — Jakob (git: korok2) shared Impeccable 4.12.0 in `.agents/skills/impeccable` for both contributors. On 2026-11-30, 69 skill files were verified against the personal installation, including the upstream license and notices. The tip `86cbe2d` landed in [PR #10](https://github.com/IBE160-2026/G08-holoien-bele/pull/10). The remote branch `codex/c05-impeccable-setup` was retired on 2026-12-03.

Before starting a story, record its objective, acceptance criteria, FR/NFR IDs, dependencies, expected tests and agreed driver in GitHub Issues. Coordinate on Discord and link the draft PR. Update the issue with actual test results, blockers and the next action.

## Shared-file coordination

- Agree on the engine/progress API and state/error contracts before parallel coding. Discuss changes to shared interfaces together.
- Agree together on the order of edits to schemas and migrations, dependency manifests, Compose, CI, the app shell, shared UI components and UX contracts.
- Case facts/dialogue/hints are frozen in approved version 1.2. A case change requires a recorded content decision and revalidation, not a developer's convenience fix.
- Coordinate edits to the same register rows. Put live progress in the linked issue or PR.

## Review, milestones and dates

Follow [CONTRIBUTING.md](../CONTRIBUTING.md). The PR driver self-reviews the final diff and verifies acceptance evidence. A second-person review is optional. Record actual pairing and review contributions.

The original internal target for a near-complete product was 21 November 2026. Code/functionality and the group reflection are due **15 December 2026 at 15:00 (Oslo time)**. Review weekly hours and any scope changes together in [the capacity issue](https://github.com/IBE160-2026/G08-holoien-bele/issues/22). Record test evidence and integrate work throughout development.
