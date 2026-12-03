# Project instructions

## Collaboration, commits and pushes

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [shared work register](.docs/team-work.md)
before changing the repository. Coordinate the task in GitHub Issues and work on
its `codex/` branch. Preserve existing changes and coordinate edits to shared files.
Daniel and Jakob share equal responsibility for the whole project. A task driver
coordinates the branch and PR on behalf of both.

The user explicitly authorized automatic focused commits and pushes to the current
task branch at stable checkpoints and before breaks, handoffs or session end.
Save incomplete work as a clearly labelled WIP checkpoint on a draft PR branch.
Do not repeatedly ask to publish those checkpoints. This standing authorization
also covers log-only commits; it overrides the logging skill's default of waiting
for a separate push request. Never treat it as permission to push directly to
`main`, autonomously merge a PR, fabricate an approval, force-push, or change GitHub settings.

Open a draft PR after the first branch push. If unavailable tools prevent it,
provide the comparison link and record the pending step. A second-person review
is optional. The PR driver checks the final diff and relevant tests. An agent may
merge only on an explicit user merge request and after the PR readiness checks.
Never invent another person's approval. Record tests honestly; a pushed WIP is a
backup, not evidence that a version works.

## Application delivery

Docker Compose is the primary path for local development and teacher evaluation
(NFR-2). Prioritize a complete, key-free Compose run from a clean checkout. For
changes that affect this path, verify startup and the affected user flow in
Compose. Vercel and Supabase support hosted deployments and PR previews (NFR-3).
Record Compose and hosted checks independently when they apply, following
[CONTRIBUTING.md](CONTRIBUTING.md).

## Session logging

Before the final summary of a task or session that changes state, use the
[`sesjonslogg` skill](.agents/skills/sesjonslogg/SKILL.md). It follows the shared
logging instructions in `.claude/skills/sesjonslogg/SKILL.md`. Record the task,
plan, results and links to open GitHub Issues in `.logs/<git-user-slug>/`. Commit
only the session log in a separate log-only commit on the task branch and push
under the standing authorization above. Keep feature and policy changes in
separate commits.

BMAD `.memlog.md` files are workflow decision records; they do not replace the
project session log. When continuing earlier work, read the relevant session
log and linked GitHub Issues before proceeding.

[GitHub Issues](https://github.com/IBE160-2026/G08-holoien-bele/issues) is the
tracker for actionable project work. The shared register links issues and records
the plan and dependencies. Daniel and Jakob make all project decisions and write
all AI prompts together on Discord over screen share. Most work runs through
Daniel's higher-usage subscription, which produces more logs under his account.
Record both participants in joint work and keep actual Git authorship and known
contribution times accurate.
