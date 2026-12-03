---
title: "UX experience contract: Readback"
status: final
created: 2026-11-08
updated: 2026-12-03
visual_contract: DESIGN.md
sources:
  - ../../prds/prd-G08-holoien-bele-2026-11-08/prd.md
  - ../../prds/prd-G08-holoien-bele-2026-11-08/addendum.md
  - ../../prds/prd-G08-holoien-bele-2026-11-08/case-spec.md
---

## Investigation playtest

The [Readback prototype](ordrett/index.html) opens with the case introduction and a local demo account. The briefing offers the two initial documents. The first interview starts with 12 shared turns, three equally available interviewees, four opening questions each and no preselected speaker. Additional dialogue opens through discoveries. Saved testimony remains free to read, including earlier versions of an answer.

Each collected document has a visible Open button. In the side-by-side layout, readers open a document directly from the evidence panel. In the stacked layout, Choose a document beside an answer opens the same list with the witness, line number and quotation above it. No document is preselected. Readers may change documents and return to the invoking line. Desktop uses a side panel. Narrow screens switch to the file and restore focus and scroll position on return. Presenting a document is a separate, priced action with confirmation. Hints are requested explicitly. The four discoverable documents are added as their authored exchanges occur.

Player-facing evidence cards use the approved neutral copy in case version 1.2. Players interpret the observations, records and attributed statements themselves.

## Resolution and returning players

Accuse one person with zero to three distinct collected documents. Review the selection and confirm the end-of-attempt warning. On a successful save, show a persistent result dialog. Fully proved shows Investigation successful. Wrong culprit and correct culprit with insufficient proof both show Investigation failed, each with its own reason. Review submission opens the immediate read-only transcript, documents and accusation. Preserve chronological order and each witness’s original line numbers. Reveal solution is optional. Escape from the result, leaving the review, or reloading returns to Profile.

Each account has one save per case. Resume returns to the briefing until the player enters the interview register, then restores the investigation. Any confirmed accusation marks the case Complete. Profile offers Replay. Confirming replaces only that case’s save and opens a fresh briefing. Cancelling preserves the save. A new case shows Open case. During play, Profile offers Resume and a confirmed Restart. Replay starts the same mystery with two initial documents, 12 turns and an empty transcript.

## Playtest boundary

Registration and sign-in simulate the account screens using a fictional username and a shared demo password. Progress is stored in this browser. Production authentication, server-side ownership and concurrent-save enforcement, PostgreSQL persistence, clean-checkout Docker Compose evaluation and Vercel/Supabase previews remain application delivery requirements. This local UI exercise provides no deployment or production-security acceptance evidence.

## Evidence discovery feedback

A successful discovery names the new document in a filing slip and live announcement and plays the two-note evidence cue once if enabled. Each file entry keeps its New marker across other actions, reload and resume until opened. Opening the filing slip or file entry clears only that item. Closing returns focus to the invoking control, or its numbered transcript line if a layout change hid that control. Reading and resuming are silent. The browser remembers the sound preference.

## Investigation controls and return flow

Profile, Evidence sound and Rules sit in the utility header during investigation. A sticky game bar groups turns left, Hint and Make accusation. The question list repeats the remaining budget where a turn can be spent.


## Implementation handoff

| Player journey | Interaction to preserve |
| --- | --- |
| Start | Introduce the case, show account entry with field help, then the profile and briefing. Let players read both initial documents before choosing a witness. |
| Investigate | Preserve historical answers. Show cost before new exchanges and save discoveries with the exchange. At zero turns, keep review, hints and accusation available. |
| Resolve | Keep accusation selection, submission review, end-of-attempt confirmation, outcome and voluntary solution reveal distinct. Cancelling preserves progress. |
| Return | Resume at the saved briefing or interview. A completed case offers confirmed replay. Cancellation preserves its status. |

Production interfaces must expose the [PRD reliability and session states](../../prds/prd-G08-holoien-bele-2026-11-08/addendum.md): pending save, failure and safe retry, stale progress and refresh, and expired session with reauthentication. Restore saved progress before another action. Use labelled controls, visible keyboard focus and status announcements; return focus to the invoking answer after mobile evidence reading.

Ship The North Quay File as the sole authored case. Identify each case by a stable ID and version. Load its cast, evidence, exchanges, budget, hints and proof rules from its definition so another authored case can use the same screens and engine. Architecture owns authoritative saves, case-version compatibility, safe retries after uncertain accusation responses, and rejection of stale writes after replay. Test case isolation with a second fixture in development.

Three people outside the team play without coaching. Observe which controls they use, whether they notice and open new evidence, and how they explain their verdict before revealing the solution. When at least two encounter the same confusion, revise the affected control, cue, interaction or wording and retest it. Record observations, changes and retest outcomes. Completion time and prior genre experience are outside the evaluation. Check the cue with sound enabled and muted. Production acceptance includes Chrome/Edge at normal and doubled zoom, 360×800 mobile, and separate Compose and hosted checks.
