# Docker Compose PR verification

## 2026-12-07 kl. 12:28 — NorskNoobing

### Task

Update the PR policy so pre-deployment application testing uses the local Docker Compose stack. The project working agreement records Daniel Holøien and Jakob Saleh Bele as joint decision-makers and prompt authors. The configured Git author for this change is NorskNoobing.

### Plan

- Update the PR template, contributor and agent guidance, and active delivery requirements.
- Align the architecture, hosting handoff and issue acceptance criteria with [C08](https://github.com/IBE160-2026/G08-holoien-bele/issues/26).
- Verify the documentation and publish a draft PR from the task branch.

### Result

- Commit `5eaf1a6` on `codex/c08-compose-pr-verification` sets Docker Compose with local PostgreSQL as the pre-deployment verification environment. Application PRs record startup and affected flows with commands and results. The production plan uses Vercel from `main` with the existing Supabase project, with smoke checks at release time.
- Pushed the policy commit and opened [draft PR #27](https://github.com/IBE160-2026/G08-holoien-bele/pull/27). Updated #26, #14 and #19 to reflect the delivery and verification scope.
- Whitespace checks passed. Architecture lint reported zero findings, 55 relative Markdown links and anchors resolved, and the Build and Architecture overrides resolved for both Codex and Claude. The case-model check passed with 14 reachable states and 149 hint checks.
- The repository has no runnable application Compose stack yet. Runtime Compose checks are pending F01. This checkpoint changes policy and documentation only.

### Open items

- Build the Compose stack and CI in [F01](https://github.com/IBE160-2026/G08-holoien-bele/issues/17), rehearse evaluation in [I01](https://github.com/IBE160-2026/G08-holoien-bele/issues/19), and handle production deployment in [H01](https://github.com/IBE160-2026/G08-holoien-bele/issues/14).

### Merge readiness at 12:35 Oslo time

- The user authorized merging [PR #27](https://github.com/IBE160-2026/G08-holoien-bele/pull/27) after the final checks. Fetched `origin/main`, inspected the full diff, and checked the acceptance criteria in [C08](https://github.com/IBE160-2026/G08-holoien-bele/issues/26). Clarified the browser test matrix according to the PRD and linked the landing PR in the work register.
- The whitespace check, architecture lint, 55 relative links and anchors, all four BMAD workflow resolutions, and the full case verifier passed. The verifier reproduced the tracked report with 14 reachable states and 149 hint checks. The changes are documentation-only. F01 owns the runnable Compose stack and CI.
- GitHub showed no unresolved review threads. Its optional Vercel status reported `Deployment was blocked` under the existing hold. H01 tracks production-only publishing. GitHub records the merge result on PR #27 and closes C08 when the PR lands.

### Branch cleanup at 12:38 Oslo time

- [PR #27](https://github.com/IBE160-2026/G08-holoien-bele/pull/27) merged as `6a75dbc`, and GitHub closed [C08](https://github.com/IBE160-2026/G08-holoien-bele/issues/26).
- The user explicitly authorized deleting `codex/c08-compose-pr-verification` locally and on GitHub. Both refs matched the merged PR head `56f846a` before deletion. Verified both refs were absent after deletion and the local `main` checkout was clean and up to date.
- At 12:41 Oslo time, checked [PR #28](https://github.com/IBE160-2026/G08-holoien-bele/pull/28) against current `main`. The diff contains only this cleanup log, the whitespace check passed, and GitHub showed zero review threads and no required check failures. The user authorized merging the log and removing `codex/c08-branch-cleanup-log` locally and on GitHub once merged.
