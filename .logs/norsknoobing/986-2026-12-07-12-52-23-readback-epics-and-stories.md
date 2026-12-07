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

### Open items

- Await confirmation of the requirements inventory before designing the vertical epics. Complete the stories, dependencies, verification and driver agreement under [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16). The runnable Compose and CI foundation is tracked in [F01](https://github.com/IBE160-2026/G08-holoien-bele/issues/17).
