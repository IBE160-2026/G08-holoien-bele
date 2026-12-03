---
title: "UX experience contract: AI Detective Game"
status: draft
created: 2026-11-08
updated: 2026-12-03
visual_contract: DESIGN.md
sources:
  - ../../prds/prd-G08-holoien-bele-2026-11-08/prd.md
  - ../../prds/prd-G08-holoien-bele-2026-11-08/addendum.md
  - ../../prds/prd-G08-holoien-bele-2026-11-08/case-spec.md
---

## Investigation playtest

The [Ordrett prototype](ordrett/index.html) opens with the case introduction and a local demo account. The briefing offers the two initial documents. The first interview starts with 12 shared turns, three equally available interviewees, four opening questions each and no preselected speaker. Additional dialogue opens through discoveries. Saved testimony remains free to read, including earlier versions of an answer.

Each collected document has a visible Open button. In the side-by-side layout, readers open a document directly from the evidence panel. In the stacked layout, Choose a document beside an answer opens the same list with the witness, line number and quotation above it. No document is preselected. Readers may change documents and return to the invoking line. Desktop uses a side panel. Narrow screens switch to the file and restore focus and scroll position on return. Presenting a document is a separate, priced action with confirmation. Hints are requested explicitly. The four discoverable documents are added as their authored exchanges occur.

The approved player-facing evidence cards use the neutral wording in case version 1.1. They present observations, records and attributed statements so players can judge what they establish.

## Resolution and returning players

Accusation accepts one person and zero to three different collected documents. The player reviews the submission before ending the attempt. The verdict precedes a deliberate reveal. The profile holds one active case and the latest completed file with read-only exchanges, evidence, accusation, verdict and reveal.

## Playtest boundary

Registration and sign-in simulate the account screens using a fictional username and a shared demo password. Progress is stored in this browser. Production authentication, server-side ownership and concurrent-save enforcement, PostgreSQL persistence, clean-checkout Docker Compose evaluation and Vercel/Supabase previews remain application delivery requirements. This local UI exercise provides no deployment or production-security acceptance evidence.

## Evidence discovery feedback

After a successful exchange adds a new item, a filing slip above the transcript names the document and offers direct access. Its file entry carries a New marker in this view until opened. A short two-note chime accompanies the discovery. The player can mute evidence sounds independently; the browser remembers the preference. The existing live status announces the document name. Reading, replay and resume are silent.

## Investigation controls and return flow

Profile, Evidence sound and Rules sit in the utility header during investigation. A sticky game bar groups turns left, Hint and Make accusation. The question list repeats the remaining budget at the point of spending a turn. Players accepted resuming through the existing transcript and documents, the accusation review and cancellation sequence, and the verdict and completed-attempt review.

After a confirmed accusation is saved, a persistent result dialog reports Investigation successful for a fully proved case or Investigation failed for either other verdict. A short reason distinguishes insufficient evidence from accusing the wrong person. Review submission opens the completed file. Escape returns to Profile, where the latest completed file remains accessible.


## Implementation handoff

| Player journey | Interaction to preserve |
| --- | --- |
| Start | Introduce the case, show account entry with field help, then the profile and briefing. Let players read both initial documents before choosing a witness. |
| Investigate | Preserve historical answers. Show cost before new exchanges and save discoveries with the exchange. At zero turns, keep review, hints and accusation available. |
| Resolve | Keep accusation selection, submission review, end-of-attempt confirmation, outcome and voluntary solution reveal distinct. Cancelling preserves progress. |
| Return | Resume the saved attempt from Profile. Confirm restart. Keep the latest completed attempt readable while another is active. |

Production interfaces must expose the [PRD reliability and session states](../../prds/prd-G08-holoien-bele-2026-11-08/addendum.md): pending save, failure and safe retry, stale progress and refresh, and expired session with reauthentication. Restore saved progress before another action. Use labelled controls, visible keyboard focus and status announcements; return focus to the invoking answer after mobile evidence reading.

The remaining usability follow-ups concern discovery cue volume and whether a new player notices the document controls. Carry those observations into evaluation. Production acceptance includes desktop Chrome/Edge at normal and doubled zoom, 360×800 mobile, and the PRD's separate local and hosted delivery checks.
