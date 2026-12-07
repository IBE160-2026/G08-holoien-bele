# Readback epics and stories

## 2026-12-07 kl. 12:52 — NorskNoobing

### Task

Start [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16) using the confirmed Readback planning sources and the dated output folder. Daniel Holøien and Jakob Saleh Bele share project decisions and prompt authorship under the team working agreement. NorskNoobing is the configured Git author for this checkpoint. The team still needs to agree on individual PR drivers.

### Plan

- Extract functional, nonfunctional, architecture and UX requirements into the BMad template for team confirmation.
- Use vertical slices organized around player outcomes. Keep feature code with its slice and place reused components and libraries in shared folders while preserving architecture ownership boundaries.

### Result

- Pushed the requirements inventory as WIP commit `e355157` on `codex/s01-epics-and-stories` and opened [draft PR #29](https://github.com/IBE160-2026/G08-holoien-bele/pull/29). Posted the status and next action on [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16#issuecomment-7481151648).
- Compared 15 FRs, seven NFRs, and seven architecture decision IDs to their sources. Checked 12 sequential UX requirement IDs and nine local source/reference paths. The staged whitespace check passed. This checkpoint covers planning documentation. Application and production checks did not run.
- At 12:57 Oslo time, recorded the pushed epic proposal in WIP commit `90b4743`. The team confirmed the requirements and asked for individual stories to be drafted by subagents after the epic design step. The proposal covers four ordered increments from account entry to case resolution and specifies shared component/library boundaries. All 15 FRs map to the proposed epics. The mapping and staged whitespace checks passed. Updated [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16#issuecomment-7481277754).
- At 13:14 Oslo time, pushed WIP commit `b446edc` with 14 stories drafted by four subagents and reconciled against the approved sources. The team approved the four epic boundaries and clarified that accusation is available throughout the interview register, an uncertain committed accusation can recover the current result and review in the same open flow, and post-verdict evidence reads leave saves unchanged. Verified coverage of all 41 FR/NFR/UX/architecture IDs, Given/When/Then structure, numbering, earlier-only dependencies, source paths and staged whitespace. Application verification remains part of implementation. Updated [draft PR #29](https://github.com/IBE160-2026/G08-holoien-bele/pull/29) and [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16#issuecomment-7481686591).
- At 13:20 Oslo time, the team confirmed the stories and scoped final validation to the planning document. Reviewed requirement coverage, story size and acceptance criteria, predecessor-only implementation order, schema ownership and shared-module boundaries. Clarified the starter, first use of login failure storage, briefing rule copy and unsuccessful confrontation criteria. All 41 traceability IDs, 14 story formats, source paths and staged whitespace passed. Pushed validated commit `91f56f7` and updated [draft PR #29](https://github.com/IBE160-2026/G08-holoien-bele/pull/29) and [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16#issuecomment-7481814243).
- At 14:02 Oslo time, the team confirmed workflow completion and requested commit and push. Marked the plan complete in `0a00d12` and pushed to [draft PR #29](https://github.com/IBE160-2026/G08-holoien-bele/pull/29). Rechecked the 14 stories, 41 traceability IDs, dependency order, source paths and staged whitespace. Verified that the document body matches the validated version and posted the completion on [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16#issuecomment-7482843126).
- At 14:05 Oslo time, the user directed the merge of [PR #29](https://github.com/IBE160-2026/G08-holoien-bele/pull/29). Fetched `origin`, verified that current `main` is an ancestor of the task head, and reviewed the two-file documentation diff. The whitespace, 14-story and 41-ID coverage, acceptance-criteria structure, dependency order and source-path checks passed. GitHub reported no unresolved review threads or required checks. The optional Vercel status reported `Deployment was blocked`, consistent with the documented hold and the project's production-only policy. The PR page records the merge outcome.

### Open items

- The epics and stories workflow is complete. The team's PR-driver agreement remains open under [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16). The Compose foundation remains tracked in [F01](https://github.com/IBE160-2026/G08-holoien-bele/issues/17).
