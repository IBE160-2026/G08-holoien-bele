---
stepsCompleted: ['step-01-validate-prerequisites']
status: draft
currentStep: 'step-02-design-epics'
inputDocuments:
  - '../../prds/prd-G08-holoien-bele-2026-11-08/prd.md'
  - '../../prds/prd-G08-holoien-bele-2026-11-08/addendum.md'
  - '../../prds/prd-G08-holoien-bele-2026-11-08/case-spec.md'
  - '../../architecture/architecture-G08-holoien-bele-2026-12-04/ARCHITECTURE-SPINE.md'
  - '../../../hosting-setup.md'
  - '../../ux-designs/ux-G08-holoien-bele-2026-11-08/DESIGN.md'
  - '../../ux-designs/ux-G08-holoien-bele-2026-11-08/EXPERIENCE.md'
visualReferences:
  - '../../ux-designs/ux-G08-holoien-bele-2026-11-08/ordrett/index.html'
---

# Readback - Epic Breakdown

## Overview

This document records the approved requirements for the Readback MVP and proposes the vertical epic breakdown for [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16). The epic structure is ready for review.

Plan epics as vertical slices around player outcomes. Keep each slice's UI, route integration, domain behavior and tests together where practical, while preserving the architecture's ownership of identity, gameplay writes and engine rules. Put components and libraries used by multiple slices in shared folders so they have one implementation. Keep feature-specific code with its slice. F01 provides the shared contracts and a runnable foundation before dependent work. Concrete directory names belong to F01.

## Requirements Inventory

### Functional Requirements

FR-1: Register, sign in and sign out with a username and password. Trim the username, allow 3–24 ASCII letters, digits or underscores, preserve display case and compare lowercase. Validate the whole NFC-normalized password at 15–128 Unicode code points, preserving spaces and rejecting common passwords offline. Use exact field help and errors from the addendum and keep them visible or associated with labelled controls as applicable. Check lengths at 2/3/24/25 and 14/15/128/129. Registration signs the player in. Use the same invalid-login text for an unknown username and wrong password. Across instances, block after five failures per normalized username/IP pair or 20 per IP per rolling 15 minutes. Blocked attempts add no failure. Successful login clears only pair eligibility. Expire sessions after 30 minutes without deliberate authenticated activity or eight hours from sign-in. Support independent device sessions and revoke only the current session on logout. Expiry preserves saves and rejects new actions without charges. Display the approved expiry text, restore state after reauthentication and reconcile uncertain actions without automatically resubmitting them.

FR-2: Authorize all reads and writes of attempts, transcripts, evidence and results against the active account. A second account cannot access an active or completed attempt by its identifier. Denials leave the owner's progress unchanged.

FR-3: Autosave phase, selected interviewee, chronological transcript, collected and unread evidence, turns and character state. Opening creates a briefing save. Entering interviews advances the phase. Reloading or signing back in offers Resume at the saved phase with the same state.

FR-4: Maintain one save slot per account and case. Every confirmed accusation marks the case Complete. Offer immediate read-only review with the submitted accusation, collected documents, chronological transcript and deliberate reveal. Leaving or reloading returns to Profile with Complete and Replay. Confirm restart or replay before replacing that case's save with its briefing, two initial documents, 12 turns and empty history. Cancellation preserves the save. Other case saves are unaffected.

FR-5: Show the approved briefing and two initial supporting documents before investigation. A fresh attempt starts with 12 turns. Reviewing briefing or documents is free. The three proof items are earned in investigation.

FR-6: Make all three interviewees available in any order. Show only unlocked questions and select authored responses for the current state. Switching and rereading are free. Preserve earlier answers and offer newly unlocked follow-ups separately.

FR-7: Supply six authored evidence items, including two initial supporting items, three discoverable proof items and one other discovered item. Collect evidence automatically with its successful exchange. Rereading adds no duplicate. Collection survives resume.

FR-8: Allow presentation of collected evidence to interviewees and apply the authored state-dependent branch. A new exchange costs one turn, including unsuccessful responses that give no new information or explicit judgment of relevance or innocence. An unchanged branch is freely readable. A later eligible new branch costs one turn and preserves prior testimony.

FR-9: Display a shared budget of 12 turns for each fresh attempt. Deduct one per completed new question, follow-up or confrontation exchange. Switching, rereading, unchanged confrontation repeats, reviewing evidence and asking for hints are free. Handle failures, stale commands and retries under NFR-1. Budget changes require a recorded team decision based on playtest evidence.

FR-10: At zero turns, reject new exchanges without state changes, a negative budget or forced accusation. Keep evidence, prior exchanges, hints and accusation available.

FR-11: At any time, let the player accuse one interviewee with zero to three distinct collected items. Prevent a fourth item. Review the picks and warn that confirmation ends the attempt. Cancellation costs no turns and keeps play active. Confirmation closes the attempt and prevents further exchanges or accusations in it.

FR-12: Return wrong culprit, correct culprit with insufficient proof, or fully proved according to the submitted person and approved three-item proof set. Show the accusation and reason without additional culprit or missing-proof disclosure before deliberate reveal.

FR-13: After a verdict, reveal the approved culprit, proof and contradictions only when the player explicitly selects Reveal solution for that completed attempt in the immediate result flow.

FR-14: Provide a short English introduction before account entry, followed by the briefing and concise rules. Explain charged and free actions, the shared budget, evidence collection, proof, accusation confirmation, optional hints and untimed play without exposing the solution.

FR-15: Give free, explicitly requested authored hints using the approved priority, milestone and fallback rules. A request does not change gameplay state. Ordinary turn spending at positive budget leaves the hint unchanged. Use review guidance at zero turns and omit the culprit, proof-set identity and solution.

### NonFunctional Requirements

NFR-1: Atomically commit applicable exchanges, turn deduction, evidence, character state and receipt. Failed uncommitted actions cost zero. Show pending progress and suppress duplicate submit. Reconcile timeouts against saved state before acting again. A retry of a committed command returns its saved outcome without reapplying it. Across tabs/devices, the first valid command from a revision wins. Reject a different stale command without changes or charges and prompt refresh. Cover questions, confrontations, accusations and attempt replacement. Keep saved progress through failures and provide safe explicit retry.

NFR-2: From a clean checkout, `docker compose up --build` starts the full app and local PostgreSQL from one `docker-compose.yml` with schema and approved case data. Document setup, URL, readiness and retained-volume restart. Use Compose for local development, PR verification and teacher evaluation without hosted credentials, external service accounts, AI keys, a separate application runtime or a separate database installation. Preserve accounts and saves across local shutdown/restart or container recreation when storage is retained.

NFR-3: Publish the same application, schema and gameplay from `main` to Vercel with the existing Supabase PostgreSQL project on free hosting. Keep local and production accounts and saves independent. Verify PRs in Compose and smoke-test production after publishing.

NFR-4: Keep case facts and solution fixed per attempt. Deterministic rules control eligibility, accounting and verdicts. Verify a fair route to all three proof items within the budget.

NFR-5: Verify Chrome and Edge desktop at 1280 × 800 and 100% zoom, then at 200% zoom in the same browser window. Verify Chrome mobile emulation at 360 × 800 CSS pixels, portrait, at 100%. Require readable text and visible, reachable controls without overlap, clipping or horizontal page scroll. Keep sign-up guidance readable. Verify labelled controls, visible focus and keyboard access for all desktop core actions. Record browser versions and settings.

NFR-6: In warm local Compose with one player, measure 20 samples for each of seven action groups: new question, new confrontation, hint, evidence review, transcript review, resume and confirmed accusation. Require at least 19 of 20 within two seconds in each group from input to usable UI, including confirmed persistence for mutations. Prepare fixtures outside timing, count failures as misses and exclude startup or initial cold load. Record machine/OS, Docker allocation, browser, fixtures and outcomes. Correct misses or obtain an explicit team exception.

NFR-7: Store password hashes, enforce server-side ownership and keep the database and credentials server-only. Commit configuration placeholders and ignore local secrets.

### Additional Requirements

- **AD-1 and structural seed:** Begin with F01's architecture-approved Next.js App Router / `create-next-app` scaffold, preserving `AGENTS.md`. Use the approved pins in the architecture stack and commit the verified lockfile. Publish shared typed command, outcome and player-view contracts with canonical case IDs and slot revision before dependent work. Keep same-origin route handlers thin, validate input and resolve authenticated accounts at the server boundary. Distinguish invalid input (400), expired session (401), missing/inaccessible record or receipt (404), stale state (409) and action ID reuse (409) by machine-readable error. Keep player state and sessions out of shared caches.
- **AD-2 — Ownership and case model:** The deterministic engine takes a versioned case, saved state and typed action. Progress alone writes owned gameplay. Preserve the version pinned by each attempt. Use a monotonic slot revision from zero across opening, mutations, completion and replacement, with at most one active attempt and latest complete pointer. Expose the player projection only. Keep hidden proof, prerequisites, unselected responses, author notes and unrequested solution out of client state, verdicts and receipts.
- **AD-2 — Concurrency and reconciliation:** Commands carry a client action ID and observed revision. Lock the owned slot transactionally, including on creation. Check receipt identity and input before the revision. Commit engine changes, revision and receipt together. An unchanged confrontation preserves state, revision and turns. Keep receipts through replacement. An authenticated read-only lookup distinguishes an old receipt from current view. A missing receipt remains unresolved. Retry explicitly with the same action ID, payload and revision before enabling unrelated commands. A historical receipt cannot restore a superseded view.
- **AD-2 — History and progress:** Preserve chronological exchanges and stable numbered lines per witness. Store unread evidence separately from per-action new discoveries, deduplicated by committed action ID. Persist selected interviewee and unread changes through progress. Treat review and hints as free and keep completed records internal outside immediate review.
- **AD-3 — Credentials and sessions:** Use app-owned validation shared with the browser and enforced on the server. Check whole passwords against the NFC/lowercase lookup in `@zxcvbn-ts/language-common` 4.2.0. Hash the full case-sensitive normalized input via async scrypt, random salt, stored parameters and constant-time verification, using the architecture's scrypt parameters. Store only the opaque token digest in PostgreSQL. Use host-only HttpOnly SameSite=Lax cookies and Secure on hosted HTTPS. Enforce same-origin mutations, use the database clock for eligibility, and refresh idle time only on deliberately authenticated activity. Restore state after sign-in without sending a pending mutation automatically.
- **AD-4 — Throttling:** Serialize rolling login limits per IP in PostgreSQL. On Vercel validate the platform-provided client IP and reject login if unavailable. In loopback Compose use the fixed local bucket. Count failures against normalized username/IP and aggregate IP limits and preserve applicable aggregate failures after successful login.
- **AD-5 — Migrations and startup:** Use PostgreSQL 17 and one reviewed Drizzle migration history and command. In Compose wait for DB health and successful one-shot migrations before app startup. Use a named volume, loopback UI and preset local-only service credentials. Package and validate approved case data before readiness. For releases, verify necessary schema changes before the dependent deployment, with a separate migration credential and live-version-compatible rollout. Keep hosted DDL out of app boot, request handling and Vercel builds.
- **AD-6 — Production:** Use encrypted transaction pooling with prepared statements disabled and a bounded client pool. Apply least-privilege runtime access and keep app tables outside Supabase Data API exposure. H01 coordinates `main`-only publishing, replacement of the earlier Production app connection, deployment and traffic holds, free-tier eligibility, and production database and saved-progress smoke checks. PR runs use disposable local PostgreSQL in Compose.
- **AD-7 — Application verification:** Run the case authoring verifier and engine tests. Use HTTP and real PostgreSQL for ownership and case isolation with a test-only second case, expiry/logout, throttling, stale actions, retries and receipt recovery after restart. In Playwright, use the clean-checkout Compose app for registration, discoveries with sound enabled and muted, save retention after container recreation, cancelled confirmations, all three verdicts, explicit reveal, leaving/reloading review and replay. Apply the PRD browser and response-time checks in Compose.
- **Approved case v1.2:** Ship The North Quay File as the sole playable case. Use its dedicated, version-controlled [machine-readable bundle](../../prds/prd-G08-holoien-bele-2026-11-08/case-data.json) for exact authored content and rule order. Load cast, evidence, exchanges, turn budget, hints and proof from the definition so other authored cases could use the same engine and screens. Preserve all 18 confrontation pairs, authored response priority and prerequisite conjunctions. Free repeats use the saved question answer or the same confrontation pair and response branch. An admission does not finish the case. Use the approved four-turn and nine-turn proof paths and changed-confrontation example as test references. Any content revision requires a recorded decision and revalidation.
- **Assessment (SM-1–SM-3):** Verify FR-1–15 and NFR-1–7 end to end. Start with six blind sessions given player-visible information and six directed sessions covering wrong or insufficient accusations, exhausted turns, hints, restart and resume. Students verify findings, fix blockers and rerun affected scenarios before three external uncoached playtests. Record actions, evidence discovery/opening and pre-reveal verdict explanations. If two people share the same confusion, revise the control, cue, interaction or wording and retest. Retain paths, findings, fixes, reruns and contributions for the group reflection. Evaluate understandable evidence-based play.

### UX Design Requirements

UX-DR1: Use Readback in the masthead and The North Quay File as the case title. Reference the current Ordrett prototype for introduction, account entry, Profile, briefing, interviews, document reader, accusation and immediate submission review. Use production account and persistence behavior in the app.

UX-DR2: Implement the gray `#d7d7d7` desk, white statement sheet, dark `#171717` ink and `#181818` utility header. Use Georgia for case/witness headings, Courier New for numbered statements and system sans serif for controls/instructions. Keep evidence as readable text.

UX-DR3: Style primary navigation and confirmation with dark filled controls. Use clearly bordered, underlined Open controls on evidence entries. Use text and contrast for New and spell out verdict meanings. Provide persistent labelled field help, associated field errors, visible focus and status announcements.

UX-DR4: Present the transcript sheet and narrower evidence file side by side above 760 CSS pixels and stacked at 760 or below. Wrap long statements and allow vertical page scrolling. Show line-level Choose a document only in the stacked layout.

UX-DR5: Expose Profile, Evidence sound and Rules in the investigation header. Make turns left, Hint and Make accusation available together in a sticky game bar and repeat the remaining budget above the questions. Show exchange cost next to the applicable action before confirmation.

UX-DR6: Show both initial documents in briefing. Start interviews with three equally available witnesses, four opening questions each and no preselected speaker. Keep saved testimony, including earlier versions, freely readable. Preserve chronological order and stable witness line numbers. Keep review, hint and accusation controls available at zero turns.

UX-DR7: In wide mode, open any collected document directly from the file alongside the transcript. On narrow screens, switch to the evidence reader and restore focus and scroll on return. In the line-level picker, show the invoking witness, line number and quotation above the file list. Leave document selection empty until the player chooses. Allow changing documents and returning to the invocation. Separate free reading from priced, confirmed presentation. Use the approved neutral card wording.

UX-DR8: On a new discovery, show a filing slip naming the document, announce it and play the two-note sound once if enabled. Persist the browser sound preference. Review and resume stay silent. Keep each New marker across actions, reload and resume until that item is opened. Opening from the slip or file clears only that item. On close, restore focus to the opening control or numbered line if the layout changed.

UX-DR9: Keep culprit/evidence selection, submission review and end-of-attempt confirmation distinct. On a confirmed save, open a persistent result dialog with the outcome heading above its reason and a visible Review submission control. Use Investigation successful for fully proved and Investigation failed with outcome-specific reasons for the other verdicts.

UX-DR10: Show the immediate read-only accusation, documents and chronological transcript with original witness line numbers. Reveal the solution through an explicit action. Escape from the result, leaving review or reloading returns to Profile.

UX-DR11: Profile displays Open case for an unopened case, Resume and confirmed Restart during play, and Complete with confirmed Replay after a verdict. Resume the saved phase. Cancellations preserve status and state. Successful replacement starts in the briefing with the initial documents, 12 turns and empty history.

UX-DR12: Expose pending save, failure and safe retry, stale progress and refresh, and expired-session and reauthentication states. Prevent duplicate submit while pending, announce status and restore verified saved progress before accepting another gameplay command.

### FR Coverage Map

| Requirement | Epic coverage |
| --- | --- |
| FR-1 | Epic 1 owns accounts, sessions and throttling. Epics 2–4 integrate saved-state recovery and session expiry in their flows. |
| FR-2 | Epic 2 establishes owned case access. Epics 3–4 apply it to investigation and completed results. |
| FR-3 | Epic 2 delivers briefing autosave and resume. Epic 3 persists and restores the complete investigation state. |
| FR-4 | Epic 2 establishes the save slot and Profile entry/resume. Epic 3 adds confirmed in-play restart. Epic 4 completes the case lifecycle with Complete, immediate review and confirmed replay. |
| FR-5 | Epic 2 delivers the authored briefing, initial evidence and budget. |
| FR-6 | Epic 3 delivers authored interviews, unlocking and free history. |
| FR-7 | Epic 2 displays initial documents. Epic 3 delivers automatic discovery, persistence and review. |
| FR-8 | Epic 3 delivers evidence presentation and authored confrontation branches. |
| FR-9 | Epic 3 delivers visible shared turn accounting for investigation. |
| FR-10 | Epic 3 keeps investigation review and hints usable at zero turns. Epic 4 keeps accusation available at zero turns. |
| FR-11 | Epic 4 delivers accusation selection, warning, confirmation and cancellation. |
| FR-12 | Epic 4 applies the authored proof rule and presents all three outcomes. |
| FR-13 | Epic 4 adds the explicit solution reveal. |
| FR-14 | Epic 1 introduces the game before account entry. Epic 2 delivers the rules and briefing. Epic 3 keeps Rules accessible during investigation. |
| FR-15 | Epic 3 delivers free, requested hints, including review guidance at zero turns. |

## Epic List

### Epic 1: Enter Readback with a secure account

Players can start from the Readback introduction, create an account with clear field guidance, sign in to Profile, and sign out. The teacher and contributors can run and verify that journey from a clean checkout in Docker Compose. The signed-in Profile shell is the end of the first increment.

**FRs covered:** FR-1, FR-14 (public introduction).

**Dependencies and boundaries:** F01 is the first enabling work within this epic. Establish the scaffold, key-free Compose startup, migrations and readiness, versioned case validation, documented entry point, PR checks and shared contracts before feature work. Then deliver A01 and the public entry portion of A03 through the existing app. The account module owns credentials, sessions and throttling and exposes the authentication boundary used by all later slices. No case save is required to register, sign in or sign out.

### Epic 2: Open The North Quay File and resume the briefing

Players can open the case from Profile, read the approved briefing and its two initial documents, learn the rules, and return later to the same owned briefing. This increment is usable through Profile, briefing and evidence reading. The interview transition is enabled by Epic 3 when it can open the working register.

**FRs covered:** FR-2, FR-3 (briefing), FR-4 (save slot and Profile entry/resume), FR-5, FR-7 (initial evidence), FR-14 (briefing and rules).

**Dependencies and boundaries:** Uses Epic 1's authenticated Profile and the F01 contracts. Brings the scoped A02 save-slot/open/resume behavior, the G01 initial case projection and A03's briefing/rules presentation together. Progress provides the owned save and player view. Implement the evidence reader here and reuse it in later slices. Verify briefing persistence and owner isolation through the browser and HTTP/PostgreSQL boundary.

### Epic 3: Investigate, collect evidence and resume play

Players can enter the interview register, question witnesses, present documents, follow up on discoveries, request hints and review their investigation even at zero turns. They can leave and resume with the same investigation or confirm a restart from a fresh briefing. Investigation, history, evidence and hints are usable on their own at this checkpoint.

**FRs covered:** FR-2, FR-3 (investigation), FR-4 (restart), FR-6 through FR-10 (investigation), FR-14 (access to Rules), FR-15.

**Dependencies and boundaries:** Builds on Epic 2's briefing, player view, save-slot contract and reader. Bring G01's investigation transitions, A02's persisted investigation and command reliability, and G02's investigation UI together. Keep questions, confrontations, evidence cues, hints and history within this slice so the same components can evolve in sequence. The engine decides transitions. Progress applies them and reconciles receipts through the previously published command contract. Verify real save/resume, duplicate/stale handling, zero-turn actions and the approved route to the proof items.

### Epic 4: Submit an accusation, review the outcome and replay

Players can accuse with the evidence they choose, confirm or cancel the submission, receive the authored verdict, review the immediate result, and deliberately reveal the solution. Profile marks the case Complete after every verdict and offers confirmed replay without affecting other case saves. This increment completes the playable case.

**FRs covered:** FR-2, FR-4 (completion, immediate review and replay), FR-10 (accusation at zero turns), FR-11 through FR-13.

**Dependencies and boundaries:** Uses Epic 3's saved testimony, collected evidence and revisioned actions. Bring G01's proof evaluation, A02's terminal save and replay behavior, and G02's accusation and result UI together. Reuse the evidence reader, read-only transcript presentation and confirmation controls where the behavior matches. Add the Make accusation control when its flow is usable. Test all verdicts, confirmation cancellation, disclosure limits, retry across replacement and return to Profile.

### Shared modules and release verification

- Share UI primitives, the evidence reader and compatible read-only history presentation in shared component folders when a second slice uses them. Share typed contracts, command transport/error handling and test helpers in shared library folders as their reuse is established. Keep slice-specific UI, workflows and tests local. Other slices call the published account, progress and engine interfaces. Each schema or interface change has one owning story and PR driver to coordinate edits.
- Verify NFR-1 with Epic 2's first owned command and extend it across investigation and resolution in Epics 3–4. Epic 1 establishes NFR-2 and the credential/session portion of NFR-7. The case slices exercise retention and enforce ownership. Epic 3 verifies NFR-4 proof reachability and Epic 4 verifies evaluation of that proof. Apply NFR-5 to core controls as each slice lands. I01 verifies NFR-2 plus the integrated PRD usability and timing checks (NFR-5 and NFR-6) against the complete flow in Compose.
- I01 rehearses the complete teacher flow after Epic 4. T01 runs the blind and directed sessions, verifies fixes and conducts uncoached playtests. D01 collects evidence throughout. H01 separately owns NFR-3 production publishing from `main` and the production smoke check. The issue boundaries in the shared register still track implementation and release responsibilities.

<!-- Story sections follow after epic structure approval. -->
