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

### Open items

- Await confirmation of the proposed epic boundaries, then draft the stories with subagents and verify dependencies and acceptance criteria. Driver agreement remains open under [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16). The runnable Compose and CI foundation is tracked in [F01](https://github.com/IBE160-2026/G08-holoien-bele/issues/17).
