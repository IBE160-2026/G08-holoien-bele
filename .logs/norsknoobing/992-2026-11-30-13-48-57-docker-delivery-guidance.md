# Docker delivery guidance

## 2026-11-30 kl. 13:48 — NorskNoobing

### Task

Daniel requested that the skills and docs reflect Docker's role in both local development and teacher evaluation and give it priority alongside hosted deployment.

### Plan

- Check the approved delivery requirements and PR verification guidance.
- Update the README, project instructions, PRD, team workflow and BMAD team overrides.
- Verify the links and overrides, then publish the documentation change for review.

### Results

- `41441d9` makes Docker Compose the primary local development and evaluation path and documents independent Vercel and Supabase checks for the hosted path. The branch is published as [draft PR #8](https://github.com/IBE160-2026/G08-holoien-bele/pull/8).
- Whitespace checks passed. Five relative Markdown links and anchors resolved. The BMAD resolver loaded the Architecture and Build overrides for both Codex and Claude.
- The repository has no application Compose stack yet. This documentation change supplies no application runtime evidence.

### Open items

- F01 supplies the Compose stack and README instructions. I01 rehearses clean startup, key-free play and restart with retained storage. See the [shared register](../../.docs/team-work.md#task-register).

### Branch synchronization at 14:07 Oslo time

- After PR #9 landed, merged current `main` into the PR #8 branch as `be4e7fb`. Resolved the overlap in the team register and personal open items by keeping the Docker evaluation and human playtest entries from their respective PRs.
- Verified 12 relative Markdown links, the four BMAD workflow resolutions, the combined PRD requirements and a clean whitespace check. The Compose application stack and the evaluation rehearsal remain tracked under F01 and I01.

### Merge readiness at 14:08 Oslo time

- The user authorized merging PR #8. Reviewed the documentation and workflow overrides against current `main` and confirmed a clean whitespace check and GitHub mergeability. Application runtime and preview checks are inapplicable to this guidance update.
- [PR #8](https://github.com/IBE160-2026/G08-holoien-bele/pull/8) records the merge outcome. Follow-up is in [F01](https://github.com/IBE160-2026/G08-holoien-bele/issues/17) and [I01](https://github.com/IBE160-2026/G08-holoien-bele/issues/19).
