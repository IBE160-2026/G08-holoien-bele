# Open items

Retrospectively reconstructed from this Codex chat on 2026-11-08. Completed entries below describe outcomes established in the conversation, not a pre-existing issue history.

## Open items

- [x] 2026-11-09 [Hosting / H01](993-2026-11-09-08-32-00-hosting-setup.md) — Daniel created a new Hobby account; g08-skarmory/g08-holoien-bele project, GitHub/main link and Production DATABASE_URL Secret configured without deployment. Shared ownership/status: [H01](../../.docs/team-work.md#task-register). (resolved 2026-11-29)
- [x] 2026-11-29 [Supabase inactivity / H01](993-2026-11-09-08-32-00-hosting-setup.md) — Restored the existing project to ACTIVE_HEALTHY. Daniel's saved local DATABASE_URL passed read-only SELECT 1 over TLS. (resolved 2026-11-30)
- [ ] 2026-11-29 [Vercel deployment hold / H01](993-2026-11-09-08-32-00-hosting-setup.md) — Once app foundation is ready, configure framework/build/runtime pooler and Preview data separation, clear the Ignored Build Step, restore automatic Git deployments, deploy and verify. The Production secret is already configured. Daniel paused Production traffic. All three old Production URLs returned HTTP 503 DEPLOYMENT_PAUSED for the tested paths. Coordinate resuming traffic with the first application deployment.
- [ ] 2026-11-09 [Hosting / R01, F01, H01](993-2026-11-09-08-32-00-hosting-setup.md) — Agree build/env/migration and free preview-data isolation; verify deployed application/database flow and PR preview; record production URL in README.
- [x] 2026-11-09 [Hosting / GitHub CLI](993-2026-11-09-08-32-00-hosting-setup.md) — Installed GitHub CLI 2.103.3 per-user; signed in as NorskNoobing using Windows keyring; course repository WRITE access verified. (resolved 2026-11-09)
- [x] 2026-11-09 [Shared Supabase / H01](993-2026-11-09-08-32-00-hosting-setup.md) — Daniel confirms Jakob accepted the invitation and sees the project; supplied screenshot of Jakob's Codex test report records read-only SELECT 1, TLS 1.3 and ignored .env, without data changes or credential disclosure/commit. Not rerun by this agent. Actual application/Vercel connection remains tracked under R01/F01/H01 above. (resolved 2026-11-09)
- [x] 2026-11-09 [Local Supabase connection / H01](993-2026-11-09-08-32-00-hosting-setup.md) — Private DATABASE_URL saved in ignored .env; local psql authentication, SELECT 1 and client TLS 1.3 verification passed. (resolved 2026-11-09)

- [ ] 2026-11-08 [UX design / U01](../../.docs/team-work.md#task-register) — Observe a first-time player in the [Ordrett interview prototype](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/ordrett/index.html), record their independently chosen lead, then decide whether to adopt the prototype evidence wording in the case contract. Follow shared owner/status rather than duplicating assignments here.
- [ ] 2026-11-08 [Architecture / R01 and F01](../../.docs/team-work.md#task-register) — Daniel reviews the joint contracts and coordinates his progress/account needs; shared register owns allocation and status.
- [x] 2026-11-08 [PRD / case approval](998-2026-11-08-13-34-44-detective-game-prd.md) — Complete The Last Invoice case version 1.0 approved, including exact content, culprit, admission-based finale and demonstrated routes. (resolved 2026-11-08)
- [ ] 2026-11-08 [Stories / S01](../../.docs/team-work.md#task-register) — Break approved contracts into ready tasks with owners, dependencies and acceptance evidence.
- [ ] 2026-11-08 [Implementation / A01-A03, G01-G02, I01](../../.docs/team-work.md#task-register) — Follow the approved end-to-end allocation and reviewer model; do not start before UX/architecture/foundation dependencies.
- [ ] 2026-11-30 [Compose evaluation / F01 and I01](../../.docs/team-work.md#task-register) — Deliver the documented Compose startup in F01 and rehearse the teacher's clean-checkout, key-free playthrough and restart with retained storage in I01. [Delivery guidance session](992-2026-11-30-13-48-57-docker-delivery-guidance.md).
- [ ] 2026-11-08 [Playtests / T01](../../.docs/team-work.md#task-register) — Verify and retest agent findings before the three human sessions. Ask testers to explain their verdict before the reveal, then revise and retest recurring points of confusion as specified in SM-3.
- [ ] 2026-11-08 [Reflection / D01](../../.docs/team-work.md#task-register) — Preserve actual personal and Discord/pair contributions and quality-assurance evidence; jointly complete reflection.
- [ ] 2026-11-08 [Brief / capacity](../../.docs/team-work.md#review-milestones-and-dates) — Weekly team hours remain open. Revisit capacity if it threatens the updated deadline of 15 December 2026 at 15:00 Oslo time. Owner: team.

- [x] 2026-11-08 [PRD / D-2 hint mapping](998-2026-11-08-13-34-44-detective-game-prd.md) — Exact milestones, ordered hint content/conditions and zero-turn/fallback mapping approved with case version 1.0. (resolved 2026-11-08)
- [x] 2026-11-08 [PRD / D-3 completed review](998-2026-11-08-13-34-44-detective-game-prd.md) — Decide whether latest completed-attempt review includes a read-only transcript/evidence or only accusation/verdict/reveal. Owner: user. Resolved 2026-11-08: full read-only transcript, collected evidence, accusation/verdict and reveal; active attempt unchanged.
- [x] 2026-11-08 [PRD / D-4 simultaneous actions](998-2026-11-08-13-34-44-detective-game-prd.md) — Define player-visible behaviour for different concurrent tab/device actions, including accusation and restart, before state-changing stories. Owner: user/team. Resolved 2026-11-08: first valid saved action wins; different stale actions rejected free with refresh message; same-action retries recover the result.

- [ ] 2026-11-08 [Team policy / C01-C02](994-2026-11-08-22-47-21-team-workflow-and-ownership.md) — User requested PR #1 merge and removed the second-person review gate. Daniel still coordinates C02 main-protection setup/verification with an admin if needed; PRs/checks remain, required approvals are zero. See the shared register and linked PR for actual state.

## Completed in this chat

- [x] 2026-11-08 [Brief](999-2026-11-08-13-34-44-product-brief-teacher-feedback.md) — Resolve teacher-feedback decisions and update brief/addendum, including honest newcomer/short-session value framing. (resolved 2026-11-08)
- [x] 2026-11-08 [PRD](998-2026-11-08-13-34-44-detective-game-prd.md) — Create, reconcile and finalize the baseline PRD for UX/architecture. Stricter implementation readiness was subsequently reopened; see D-2/D-3/D-4 and other downstream items above. (baseline resolved 2026-11-08)
- [x] 2026-11-08 [Codex logging](997-2026-11-08-13-34-44-codex-session-logging.md) — Add the Codex logging entry point/root trigger and backfill this chat with linked open items. (resolved 2026-11-08)
- [x] 2026-11-08 [PRD / D-5 accounts and sessions](998-2026-11-08-13-34-44-detective-game-prd.md) — P-1/P-2 approved, including visible username/password minimum/maximum and allowed-input help before typing/submission, matching client/server validation and session/retry behaviour. (resolved 2026-11-08)
- [x] 2026-11-08 [PRD / D-6 acceptance settings](998-2026-11-08-13-34-44-detective-game-prd.md) — P-3 approved: desktop 1280 x 800 at 100%/200%, phone emulation 360 x 800 and 19-of-20 two-second samples per action group in the recorded warm local setup. (resolved 2026-11-08)
