---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
status: validated
currentStep: 'step-04-final-validation'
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

This document records the approved requirements and four vertical epics for the Readback MVP under [S01](https://github.com/IBE160-2026/G08-holoien-bele/issues/16). The 14 approved stories have passed planning validation for requirement coverage, acceptance criteria, architecture and dependency order.

Plan epics as vertical slices around player outcomes. Keep each slice's UI, route integration, domain behavior and tests together where practical, while preserving the architecture's ownership of identity, gameplay writes and engine rules. Put components and libraries used by multiple slices in shared folders so they have one implementation. Keep feature-specific code with its slice. F01 provides the shared contracts and a runnable foundation before dependent work. Concrete directory names belong to F01.

The team confirmed three implementation rules during epic approval.

- Accusation becomes available upon entering the interview register. Players can accuse before the first question and at zero turns.
- If an accusation commits but its response is lost, recover the verdict and immediate review in the same open flow while that completion is current. After leaving, reloading or replacement in another tab, route to the current Profile state. A historic receipt can reconcile the outcome but cannot reopen review or reveal the solution.
- Opening a new document during investigation clears that item's saved New marker. Opening a document in submission review leaves the saved record unchanged.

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

FR-11: From entry into the interview register, let the player accuse one interviewee with zero to three distinct collected items, including before questioning anyone and at zero turns. Prevent a fourth item. Review the picks and warn that confirmation ends the attempt. Cancellation costs no turns and keeps play active. Confirmation closes the attempt and prevents further exchanges or accusations in it.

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

UX-DR8: On a new discovery, show a filing slip naming the document, announce it and play the two-note sound once if enabled. Persist the browser sound preference. Review and resume stay silent. Keep each New marker across actions, reload and resume until that item is opened in investigation. Opening from the slip or file during investigation clears only that item. Opening evidence in submission review leaves saved state unchanged. On close, restore focus to the opening control or numbered line if the layout changed.

UX-DR9: Keep culprit/evidence selection, submission review and end-of-attempt confirmation distinct. On a confirmed save, open a persistent result dialog with the outcome heading above its reason and a visible Review submission control. Use Investigation successful for fully proved and Investigation failed with outcome-specific reasons for the other verdicts.

UX-DR10: Show the immediate read-only accusation, documents and chronological transcript with original witness line numbers. Reveal the solution through an explicit action. A lost response can recover the current result within the same open flow. Escape from the result, leaving review, reloading or another tab replacing the attempt returns to the current Profile state.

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

## Epic 1: Enter Readback with a secure account

Players can start from the Readback introduction, create an account with clear field guidance, sign in to Profile, and sign out. The teacher and contributors can run and verify that journey from a clean checkout in Docker Compose. The signed-in Profile shell is the end of the first increment.

### Story 1.1: Set up Readback from the starter template

As a teacher evaluating Readback,
I want to start the site locally and reach a real introduction,
So that I can begin the evaluation using the documented project setup.

**Traceability:** FR-14 (introduction), NFR-2, NFR-3 (runtime and schema parity), NFR-5, NFR-7, AD-1, AD-5, AD-6, AD-7, UX-DR1, UX-DR2, UX-DR3, F01, A03.

**Depends on:** None.

**Acceptance Criteria:**

**Given** a clean checkout and a supported Docker Compose installation
**When** I run the documented `docker compose up --build` command with no hosted credentials
**Then** local PostgreSQL starts with a named volume, migrations complete after database health and the loopback-bound app becomes ready after validating the packaged approved case.
**And** the README records the URL, readiness and retained-storage restart. Commit configuration placeholders and ignore local secrets. Keep Compose independent of the hosted connection and use one reviewed migration history for both environments.

**Given** the app is ready
**When** I visit its public entry
**Then** I see the Readback name, The North Quay File title and a short, serious, spoiler-free English introduction.
**And** the introductory screen remains readable at the NFR-5 settings and any displayed controls are keyboard reachable with visible focus.

**Given** a pull request and a fresh CI database
**When** the required checks run
**Then** they verify the approved case, framework checks and Compose startup through a browser smoke check of the public entry.
**And** initialize the repository from the architecture's pinned `create-next-app` App Router starter, preserve `AGENTS.md`, install the approved dependencies and commit the lockfile. Publish the shared typed commands, outcomes and player-view contracts with canonical case IDs, slot revision and distinct errors for invalid input, expired sessions, inaccessible records or receipts, stale progress and action ID reuse. Subsequent stories add their own domain tables as needed.

### Story 1.2: Register and reach my Profile

As a new player,
I want to create an account with clear username and password guidance,
So that I can enter my own Profile immediately.

**Traceability:** FR-1, NFR-5, NFR-7, AD-1, AD-3, UX-DR1, UX-DR3, A01.

**Depends on:** Story 1.1.

**Acceptance Criteria:**

**Given** the public introduction links to the labelled sign-up form
**When** I open the form, type in it or correct an error
**Then** it displays “3-24 characters. Use letters (A-Z or a-z), numbers (0-9) or underscores (_). Usernames are not case-sensitive.” and “15-128 characters. Spaces are allowed. No required mix of capitals, numbers or symbols. Common passwords are not accepted.”
**And** help remains visible and errors are associated with fields. Verify keyboard access, visible focus and readability using the NFR-5 browser and viewport settings.

**Given** a registration submission
**When** the client and server validate it
**Then** both apply the approved username trimming, ASCII and case-insensitive uniqueness rules and the whole-password NFC and Unicode code-point rules with spaces preserved.
**And** boundary tests exercise username lengths 2/3/24/25 and password lengths 14/15/128/129. Verify no truncation and the approved exact error copy for invalid inputs, a taken username and a whole-password match in the pinned bundled common-password dictionary.

**Given** a valid unused username and permitted password
**When** registration succeeds
**Then** it opens the authenticated Profile and stores the normalized username key, display name, a salted async scrypt hash with AD-3 parameters, and an opaque session token digest.
**And** the server sets the AD-3 cookie and applies same-origin mutation checks. HTTP/PostgreSQL tests verify duplicate-name rejection and that credentials and token digests stay server-side. Introduce only account and session tables for this story.

### Story 1.3: Sign back in with shared attempt limits

As a returning player,
I want to sign back in with my account credentials,
So that I can recover access to my own Profile.

**Traceability:** FR-1, NFR-5, NFR-7, AD-3, AD-4, UX-DR3, A01.

**Depends on:** Story 1.2.

**Acceptance Criteria:**

**Given** an existing account
**When** I sign in with the correct password and an allowed form of my username
**Then** the established account validation and session boundary returns me to Profile. A wrong password or unknown username displays “Invalid username or password.”
**And** browser checks verify labelled controls, keyboard operation and visible feedback across the NFR-5 settings.

**Given** a rolling 15-minute window of failed sign-ins
**When** the normalized username/IP pair reaches five failures or the IP reaches twenty
**Then** subsequent attempts against the applicable limit return the generic retry-later message without extending the window. A successful sign-in clears the pair's effective failure history while preserving IP aggregate history.
**And** add login failure persistence in this story. HTTP/PostgreSQL tests verify expiry of failures and concurrent enforcement at both boundaries. Serialize decisions per IP in the database, use the fixed loopback-Compose bucket and require the validated platform-provided IP on hosted sign-in.

### Story 1.4: End or restore my authenticated session safely

As a signed-in player,
I want inactivity and sign-out rules to protect my session,
So that I can sign in again without losing my progress.

**Traceability:** FR-1, NFR-1, NFR-7, AD-3, AD-7, UX-DR12, A01.

**Depends on:** Story 1.3.

**Acceptance Criteria:**

**Given** an authenticated session in two browsers and controlled session-clock fixtures
**When** one session reaches 30 minutes without deliberate authenticated activity or eight hours from issuance, or I sign out
**Then** the server rejects that expired or revoked session, and signing out clears only that browser's cookie.
**And** passive reads and polling leave the idle deadline unchanged. Deliberate authenticated requests can extend the idle deadline only before expiry, subject to the eight-hour limit. Verify timing and independent sessions using HTTP and real PostgreSQL.

**Given** a protected request arrives after expiry
**When** the app handles the response and I sign in again
**Then** it shows “Your session has expired. Sign in to continue. Your saved progress is safe.” and restores authenticated access without automatically replaying the pending request.
**And** the session boundary rejects the request before any protected mutation. Verify this with a test fixture here and use the same boundary for owned state and explicit reconciliation in later gameplay stories.

## Epic 2: Open The North Quay File and resume the briefing

Players can open the case from Profile, read the approved briefing and its two initial documents, learn the rules, and return later to the same owned briefing. This increment is usable through Profile, briefing and evidence reading. The interview transition is enabled by Epic 3 when it can open the working register.

### Story 2.1: Open The North Quay File from Profile

As a signed-in player,
I want to open my own case file and read the briefing and starting documents,
So that I can understand the investigation rules before choosing a witness.

**Traceability:** FR-2, FR-3, FR-4, FR-5, FR-7, FR-14, NFR-1, NFR-5, NFR-7, AD-1, AD-2, AD-7, UX-DR1, UX-DR3, UX-DR6, UX-DR7, UX-DR11, UX-DR12, A02/A03/G01 (#18).

**Depends on:** Story 1.4.

**Acceptance Criteria:**

**Given** an authenticated Profile with no save for The North Quay File
**When** the player selects **Open case**
**Then** the server creates one owned briefing save pinned to approved case version 1.2 and returns the approved briefing with exactly two starting documents, 12 shared turns and empty history.
**And** the rules explain the shared budget, charged and free actions, automatic evidence collection, optional hints, accusation confirmation, and untimed play. Explain that full proof needs the correct culprit and all three proof items, keeping their identities hidden. The server sends only player-visible content, and reading the briefing leaves the phase unchanged.

**Given** either initial document has a visible **Open** control
**When** the player opens it and returns to the briefing
**Then** the reader renders the approved neutral text without spending a turn or changing the save.
**And** closing the reader restores focus and scroll to the opening control. Check keyboard operation, visible focus and readable content at the NFR-5 desktop and phone settings in Compose. Reuse the reader when a later slice needs the same behavior.

**Given** two open commands target the unopened slot at revision zero
**When** the progress service handles them over HTTP
**Then** the first valid command commits the save, revision and receipt in one PostgreSQL transaction.
**And** a different stale action receives the refresh conflict, an identical retry returns its saved outcome even after the revision advances, and an action ID reused with different input gets the distinct reuse conflict. The progress service owns these writes and adds only the schema needed for opening and receipts. Cover the race and receipt branches over real PostgreSQL.

**Given** an open command is pending, its response is lost or its transaction fails
**When** the player sees the status and attempts recovery
**Then** the UI prevents duplicate submission, reconciles an uncertain result through authenticated receipt lookup, and offers an explicit retry with the original action ID, payload and observed revision when the receipt is missing.
**And** an uncommitted failure leaves the slot unchanged. Cover pending, committed-response-loss and rollback paths with Compose browser and HTTP tests.

### Story 2.2: Resume my saved briefing

As a returning player,
I want Profile to resume my saved briefing after I leave or sign in again,
So that I can keep my place and see the same case materials.

**Traceability:** FR-1, FR-2, FR-3, FR-4, FR-5, NFR-1, NFR-2, NFR-5, NFR-6, NFR-7, AD-2, AD-3, AD-5, AD-7, UX-DR6, UX-DR11, UX-DR12, A02/A03 (#18).

**Depends on:** Story 2.1.

**Acceptance Criteria:**

**Given** a saved briefing
**When** its owner reloads, signs in again or opens Profile after Compose container recreation with the PostgreSQL volume retained
**Then** Profile offers **Resume**, which restores the same owned briefing, version, starting documents, turns and empty history without creating another attempt or advancing the revision.
**And** if the earlier open command's outcome was uncertain at session expiry, reauthentication restores the current save and reconciles the receipt before enabling unrelated actions. It never automatically resubmits the command. Cover these paths in the Compose browser and measure Resume against the NFR-6 protocol.

**Given** a saved briefing owned by another account and a separate save for the same player in a test-only case
**When** an authenticated client uses the other account's slot or receipt identifier, or resumes the primary case
**Then** the server denies the cross-account requests without disclosing records and restores only the selected owned case.
**And** the other account's record and the test case's phase and revision stay unchanged in HTTP tests backed by real PostgreSQL.

## Epic 3: Investigate, collect evidence and resume play

Players can enter the interview register, question witnesses, present documents, follow up on discoveries, request hints and review their investigation even at zero turns. They can leave and resume with the same investigation or confirm a restart from a fresh briefing. Investigation, history, evidence and hints are usable on their own at this checkpoint.

### Story 3.1: Enter and resume the interview register

As a player who has read the briefing,
I want to enter the register and choose or switch interviewees freely,
So that I can investigate in my own order and continue where I left off.

**Traceability:** FR-2, FR-3, FR-6, FR-9, FR-14, NFR-1, NFR-5, AD-1, AD-2, AD-7, UX-DR1, UX-DR2, UX-DR3, UX-DR4, UX-DR5, UX-DR6, A02, A03, G01, G02.

**Depends on:** Story 2.2.

**Acceptance Criteria:**

**Given** I own a saved briefing at the current revision
**When** I enter the interview register
**Then** Progress commits the phase change and returns the register with 12 shared turns, the same two documents, an empty transcript and three equally available interviewees, with no witness preselected.
**And** the register shows Profile and Rules in its utility header and turns remaining in the sticky game bar. The shared evidence reader remains available.

**Given** I am in the register
**When** I select or switch witnesses, go to Profile and resume, or sign in again after leaving
**Then** switching is free and leaves the evidence, history and character state unchanged, and Resume restores the saved register and selected witness.
**And** the register uses the Ordrett transcript sheet and evidence file side by side above 760 CSS pixels and stacked at or below 760, with wrapped text, labelled controls and visible focus. Verify the fresh and resumed register via Compose browser tests at the NFR-5 settings and verify phase, owner and selection writes via HTTP with real PostgreSQL.

### Story 3.2: Ask authored questions and file the evidence

As a player interviewing a witness,
I want to ask available questions and have new evidence filed with the answer,
So that I can follow discoveries and preserve the testimony I heard.

**Traceability:** FR-2, FR-3, FR-6, FR-7, FR-9, FR-10, NFR-1, NFR-4, NFR-5, NFR-6, AD-1, AD-2, AD-7, UX-DR3, UX-DR5, UX-DR6, UX-DR7, UX-DR8, UX-DR12, A02, G01, G02.

**Depends on:** Story 3.1.

**Acceptance Criteria:**

**Given** a witness is selected and the attempt has turns left
**When** I ask an available question or follow-up
**Then** the register initially offers four authored opening questions per witness and exposes new follow-ups only when their prerequisites hold. Show the remaining budget above the questions and the cost before acting. The engine chooses the first eligible authored response for a new question, and Progress atomically saves the exchange, its effects, one turn charged and the receipt. A new question at zero turns is rejected without changes.
**And** rereading a question returns its original answer for free even after a different variant would qualify. Maintain chronological history and stable per-witness line numbers. Resume restores the selected witness, transcript, evidence, unread markers, turn balance and character state from the pinned version. Player payloads contain only approved player-visible content.

**Given** the exchange discovers evidence
**When** its committed outcome is first displayed
**Then** the shared evidence file adds each discovered card once with the approved neutral copy and a visible textual New marker. Name each new item in a filing slip and live announcement, and play the two-note cue once if enabled. Store the browser's Evidence sound preference and keep unread state separate from the one-time feedback.
**And** resume, rereading and replaying a receipt are silent. New survives other actions and reload until opening its card from the filing slip or file clears only that item's saved marker through Progress, for zero turns.

**Given** one or more questions are sent from the same slot revision
**When** a response is lost, an attempt fails before commit, or another valid question commits first
**Then** show saving progress and prevent duplicate submission, reconcile against the saved receipt, allow an explicit retry with the same action ID, payload and revision while unresolved, and prompt refresh for a different stale command. The accepted command charges once and no failed or stale command changes progress.
**And** verify response priority and question prerequisites with engine tests, exact receipt and concurrency behavior via HTTP and real PostgreSQL, and both sound settings, persistent New, saved history, failure feedback and return focus through browser tests in Compose. Measure new questions and transcript review under NFR-6.

### Story 3.3: Compare documents and confront witnesses

As a player checking a witness's account,
I want to read evidence beside testimony and choose when to present it,
So that I can follow contradictions and decide when a new exchange is worth a turn.

**Traceability:** FR-3, FR-6, FR-7, FR-8, FR-9, FR-10, NFR-1, NFR-4, NFR-5, NFR-6, AD-2, AD-7, UX-DR4, UX-DR5, UX-DR6, UX-DR7, UX-DR8, UX-DR12, A02, G01, G02.

**Depends on:** Story 3.2.

**Acceptance Criteria:**

**Given** I am reading a numbered answer and have collected documents
**When** I open a document
**Then** the wide register opens the reader beside the transcript, and the stacked register offers Choose a document beside answers. The picker includes the invoking witness, numbered line and quotation, starts with no document preselected and lets me change documents.
**And** on narrow screens, closing restores scroll and focus to the invoking control, or the numbered line if the layout changed. Reading is free. Presenting a document for a new exchange shows the one-turn cost and requires a separate confirmation whose cancellation preserves progress.

**Given** I select a witness and an owned collected evidence item
**When** I confirm a new presentation
**Then** the engine selects the first qualifying authored branch for that witness and item. A first delivery costs one turn even when it provides no new information. Unsuccessful responses use the approved text and avoid declaring evidence irrelevant or a witness innocent. At zero turns, reject a new branch without changes. A repeat of the same branch replays for free with the same gameplay state and revision.
**And** when later discoveries qualify a different branch, confirmation charges once and preserves the previous branch in history. After an advanced branch is recorded, it remains the replay target instead of offering an unseen lower branch. An admission files authorized evidence through the same discovery flow and leaves the attempt active.

**Given** the approved four-turn and nine-turn proof paths and changed-confrontation example
**When** they are exercised through the engine and the Compose application
**Then** both proof paths reach all three proof items within the shared budget, and the example preserves the free deflection repeat, charged admission branch and free admission repeat.
**And** verify the complete 18-pair matrix in engine tests, atomic effects and exactly-once charging for concurrent or retried confrontations via HTTP and real PostgreSQL, and comparison layout, keyboard focus and cancel through browser checks. Measure new confrontations and evidence review under NFR-6.

### Story 3.4: Request a hint and review at zero turns

As a player who is stuck or has used the turn budget,
I want to request an optional hint and reread what I have collected,
So that I can consider my next step without changing progress.

**Traceability:** FR-9, FR-10, FR-15, NFR-1, NFR-4, NFR-5, NFR-6, AD-2, AD-3, AD-7, UX-DR5, UX-DR6, A02, G01, G02.

**Depends on:** Story 3.3.

**Acceptance Criteria:**

**Given** an active interview register
**When** I select Hint beside turns remaining in the sticky game bar
**Then** the engine returns only the exact authored hint text selected by the approved priority, milestone and fallback rules, without spending turns, modifying gameplay state or exposing hidden proof, the culprit or solution.
**And** ordinary turn spending while the budget remains positive does not change the selected hint, and repeat requests without a rule change match. A deliberate hint request that reaches the server counts as session activity under AD-3. Verify milestones, priority conflicts, positive-budget fallback and zero-turn precedence in engine tests. Measure hints under NFR-6.

**Given** the turn balance is zero
**When** I request a hint, reread testimony or documents, or attempt a new exchange
**Then** the hint gives the authored review guidance, collected documents and saved question and confrontation answers remain readable for free, and the server rejects new exchanges without further changes or an automatic ending.
**And** when a different confrontation branch is now eligible, reading the previously saved branch does not invoke it. Verify the visible zero-turn and hint flows in Compose and confirm the budget and history remain unchanged via HTTP with real PostgreSQL.

### Story 3.5: Restart an active investigation with confirmation

As a player with an active investigation,
I want to confirm or cancel a restart from Profile,
So that I can start this case over without losing another case or overwriting my work by mistake.

**Traceability:** FR-2, FR-3, FR-4, FR-5, NFR-1, NFR-5, AD-2, AD-7, UX-DR3, UX-DR11, UX-DR12, A02, G02.

**Depends on:** Story 3.4.

**Acceptance Criteria:**

**Given** Profile offers Resume and Restart for my active case
**When** I choose Restart
**Then** the UI warns that confirmation replaces this case's investigation. Cancelling preserves its current state. Confirming returns me to a fresh briefing for the same case with the original two documents, 12 turns and empty history, leaving other case saves intact.
**And** a browser test in Compose verifies cancellation, keyboard focus and the replacement state. Verify case isolation with a separate test-only case via HTTP and real PostgreSQL.

**Given** a restart competes with another change or an older action's result is uncertain
**When** Progress accepts the first valid command for the known slot revision
**Then** it records the replacement and receipt atomically, advances the monotonic slot revision and preserves older authorized receipts. A different stale command changes nothing. Retrying a committed restart creates no extra attempt.
**And** an authenticated retry or lookup can recover the original outcome without restoring an older attempt, presenting hidden content or replaying a discovery cue. Verify concurrent restart/exchange handling and receipt lookup after replacement with real PostgreSQL.

## Epic 4: Submit an accusation, review the outcome and replay

Players can accuse with the evidence they choose, confirm or cancel the submission, receive the authored verdict, review the immediate result, and deliberately reveal the solution. Profile marks the case Complete after every verdict and offers confirmed replay without affecting other case saves. This increment completes the playable case.

### Story 4.1: Confirm an accusation and receive the case verdict

As an investigator,
I want to review and confirm my accusation whenever I am in the interview register,
So that I can end the case on my own terms and see how my conclusion held up.

**Traceability:** FR-2, FR-4, FR-10, FR-11, FR-12, NFR-1, NFR-4, NFR-5, NFR-6, AD-2, AD-7, UX-DR5, UX-DR6, UX-DR9, UX-DR12, A02/G01/G02 (#18).

**Depends on:** Story 3.5.

**Acceptance Criteria:**

**Given** I have entered the interview register, including before my first question or with zero turns remaining
**When** I use **Make accusation** in the game bar
**Then** I can choose exactly one interviewee and zero to three distinct collected documents, review my picks and see a warning that confirming ends this attempt.
**And** the UI prevents a fourth selection. The server rejects duplicate, uncollected or invalid selections and commands submitted before entering the register. Cancelling before confirmation returns me to the investigation with my save and turns unchanged. Verify keyboard operation and the before-first-question, zero-turn and cancellation paths in Compose.

**Given** a valid accusation against my current owned attempt
**When** I confirm and PostgreSQL commits the terminal state, completed pointer, revision and action receipt together
**Then** the dialog shows **Investigation successful** for the correct culprit with the exact approved proof set, or **Investigation failed** with distinct reasons for the wrong culprit and for the correct culprit with insufficient proof.
**And** Profile shows **Complete** after each verdict, and further exchanges and accusations against that attempt are blocked. Before deliberate reveal, the submitted accusation and outcome explain only what the verdict establishes. Verify the three outcome classes against the pinned case and test both evidence order and substituted evidence.

**Given** the command is pending, its response is lost, or a second tab sends a different action targeting the same revision
**When** the browser reconciles through the shared command and receipt contract
**Then** pending submission blocks duplicates, a committed accusation recovers the verdict once while its completion remains current in the same open flow, and a different stale command prompts refresh without updating progress.
**And** an uncertain command without a receipt allows only explicit retry of the same envelope before unrelated actions. Verify duplicate, lost-response, and accusation-versus-restart scenarios using HTTP with real PostgreSQL and Compose browser tests. Measure 20 confirmations in warm single-player Compose under NFR-6, from selection of **Confirm** to the usable saved verdict.

### Story 4.2: Review my submission and choose when to reveal the solution

As a player who has just completed an accusation,
I want to review what I submitted and choose whether to reveal the solution,
So that I can compare my reasoning with the case explanation at the time I choose.

**Traceability:** FR-2, FR-4, FR-12, FR-13, NFR-1, NFR-5, NFR-7, AD-2, AD-7, UX-DR7, UX-DR8, UX-DR9, UX-DR10, A02/G02 (#18).

**Depends on:** Story 4.1.

**Acceptance Criteria:**

**Given** the result dialog for my current completion
**When** I choose **Review submission**
**Then** I see my submitted interviewee and evidence, collected documents and chronological transcript with the original testimony line numbers.
**And** opening a document here leaves its saved **New** marker, revision and state unchanged and plays no cue. Reuse compatible document, history and dialog components. Verify keyboard access and the unchanged save via Compose browser and HTTP checks.

**Given** immediate review is open for my owned current completion
**When** I explicitly select **Reveal solution**
**Then** I see the approved culprit, proof and explanation of the contradictions.
**And** the solution stays out of earlier result and review responses, and the server rejects access outside the owned immediate flow. Verify before-reveal and after-reveal responses for all three verdicts.

**Given** my accusation committed but the response was lost
**When** I recover it in the same open flow and the completion is still current
**Then** I can open the same immediate review from the recovered verdict.
**And** leaving review, pressing Escape on the result, reloading or detecting replacement in another tab returns me to the current Profile. Cover recovery, navigation and stale-result access in Compose. A historical receipt can reconcile the verdict without granting review or solution access.

### Story 4.3: Confirm replay of the completed case

As a player with a completed case,
I want to confirm replay of that case from Profile,
So that I can investigate it afresh while keeping my other case saves.

**Traceability:** FR-2, FR-3, FR-4, FR-5, NFR-1, NFR-2, NFR-5, AD-2, AD-7, UX-DR11, UX-DR12, A02/G02 (#18).

**Depends on:** Story 4.2.

**Acceptance Criteria:**

**Given** my Profile shows a case marked **Complete** following a verdict
**When** I select **Replay**, review the replacement warning and cancel or confirm
**Then** cancelling preserves the completed save. Confirming replaces only that case's save and opens its approved briefing with two initial documents, 12 turns and empty history.
**And** a second case in the test fixtures remains unchanged. Verify cancellation, confirmation and reload to the new briefing in the Compose browser.

**Given** my fresh briefing is saved and an action receipt from the replaced attempt remains available
**When** I retry that old action or another tab submits a different stale command
**Then** the original outcome remains available for reconciliation, the stale command is rejected, and the current briefing and revision stay unchanged.
**And** no old receipt opens the superseded review or exposes its solution. Use real PostgreSQL checks for retries and case isolation. Verify the new save still resumes after Compose container recreation with the database volume retained.
