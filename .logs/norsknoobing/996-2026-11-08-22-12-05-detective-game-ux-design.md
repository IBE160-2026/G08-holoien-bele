# Detective game UX design

## 2026-11-08 kl. 22:12 — NorskNoobing

### Task

After approving the complete case including its admission-based ending, the user requests UX design with questions about remaining choices. Capture the visual and interaction contract so the implementing agent does not invent it.

### Plan

- Use the approved [PRD](../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/prd.md), its addendum and case version 1.0 as inherited behaviour, not open product decisions.
- Follow the bmad-ux workflow to capture preferences, then produce separate visual and experience contracts. Ask about unknowns rather than select a palette, layout or UI kit without input.
- Keep [DESIGN.md](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/DESIGN.md) and [EXPERIENCE.md](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/EXPERIENCE.md) in the new UX workspace with workflow decision history.

### Results

- Created the UX workspace, `.working/` and `imports/`, draft frontmatter-only DESIGN.md/EXPERIENCE.md and a workflow memlog. There is no completed UX contract or screen mock yet.
- Extracted approved UX-facing requirements to [source-context.md](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/source-context.md). Covered required capabilities/states, numerical policies, visible sign-up help, viewport/timing conditions, confirmations, read-only history, hints and spoiler protections.
- Read all five bundled design/experience examples for spine shape only. No example palette, typography, layout or kit was adopted. Public product name, visual mood/references and interview information hierarchy remain unchosen.
- Updated the PRD handoff with links to the draft UX contracts and an explicit warning that frontmatter scaffolds are not implementation-ready designs.
- Confirmed the user has already approved serious/easy-to-understand non-graphic writing, desktop-first/basic-phone support and all game rules. UX will inherit them rather than reopen scope.
- No new visual/interaction choice, runtime implementation or browser/UI test was made in this task. Source links and draft status are checked before the local log-only commit.

### Open items

- Ask the user for visual feeling/references or dislikes, the interview screen's information priorities and displayed game name; then capture further layout/navigation/component/state/responsive/accessibility choices. Tracked in [historical checklist](https://github.com/IBE160-2026/G08-holoien-bele/blob/8e003ee027c73c2576f50f3f0d6c23b608ab8d68/.logs/norsknoobing/issues.md).
- Complete the two UX spines, visual references/mocks as useful, and the workflow's review/coverage decisions before finalizing UX. Architecture and implementation stories follow; no UI-system choice is implied by the current sources.

## 2026-11-30 kl. 14:51 — NorskNoobing

### Oppgave
Skisser alle spillflatene i ti ulike SVG-konsepter med særlig vekt på avhør, landingsside og spillerside.

### Plan
Bruk BMAD UX-kildene og Impeccable fra C05. Fordel ti retninger på ti subagenter i puljer, samle dem i et lokalt galleri og sammenlign samme avhør på tvers av retningene.

### Resultat
[Konseptgalleriet](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/concepts/index.html) viser 22 sider og tilstander per retning. Fire trinn viser gratis personbytte, et betalt spørsmål, automatisk bevisinnsamling og gratis gjenlesing. Chrome rendret alle 220 visningene uten tekstoverlapp eller tekst utenfor rammen. Alle 30 frittstående SVG-filer ble XML-validert. Impeccables lokale motor manglet, så veiledningen ble brukt direkte. Spillkjøring i Compose og Vercel gjelder senere implementasjon. Konseptcommit 748d07f, [utkast-PR 10](https://github.com/IBE160-2026/G08-holoien-bele/pull/10).

### Åpne punkter
Vurder retningene, velg visuell identitet og informasjonshierarki for avhøret, og fullfør U01-kontraktene.

### Ny skisserunde i svart-hvitt

Brukeren opplevde første runde som presentasjonsbilder og ønsket en ny retning som passer et mordmysterium. Vi brukte samme replikk og spørsmål som sammenligningsgrunnlag og laget fire avhør med egen landingsside og spillerside. Filmstill og tresnitt er genererte rasterbilder innebygd i SVG. Protokollen og lysbordet er tegnet i vektor.

[Åpne studiene](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/concepts/noir/index.html). Chrome viste alle tolv flater og gjennomførte spørsmål, gratis gjenlesing og nullstilling i alle fire. De fire frittstående SVG-ene ble XML-validert. Konseptcommit 4936623. Neste åpne valg er hvilken spillopplevelse som skal bearbeides videre.

### Ordrett som hovedretning

Brukeren valgte å gå videre med Ordrett og avgrenset arbeidet til UI/UX. Vi laget en lokal [avhørsprototype](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/ordrett/index.html) med eksempeldata, lesing av bevis og separat bekreftelse før konfrontasjon. Visuell retning og interaksjon er ført i utkastene til DESIGN og EXPERIENCE. Commit a961dcc.

I Chrome ved 1280×800 og 360×800 ble gratis personbytte, dokumentinnsamling, fokusretur, mobil rulleposisjon, avbrutt og bekreftet konfrontasjon og begge bevarte svar kontrollert. Ingen horisontal sideoverflyt i de kontrollerte tilstandene. Gjenstår å observere om en førstegangsspiller selv oppdager motsetningen.

## 2026-12-03 at 14:53 — NorskNoobing

### Task
Address playtest feedback that the prototype prescribed every action and explained the contradiction. Keep the work within U01 UI/UX planning.

### Plan
Use the fixed case and its authored exchanges. Offer independent lead selection and document comparison, then exercise the returning-player and resolution flows with browser-local demo accounts.

### Result
[Ordrett playtest](../../.docs/planning-artifacts/ux-designs/ux-G08-holoien-bele-2026-11-08/ordrett/index.html), commit 99de174. Chrome at 1280×800 and 360×800 exercised four opening questions for each interviewee, six collected items, explicit document choice, unchanged-response replay, requested hints, zero turns, all three verdicts, confirmation cancellation, solution reveal, sign-out/sign-in, latest completed review, reload and restart. The two desktop/phone runs used scripted browser interaction. The proposed neutral evidence wording lives in the prototype. Compose/PostgreSQL delivery, hosted previews and production authentication remain application requirements.

### Open items
Observe an unguided first-time player and decide whether the neutral evidence edits should enter the approved case contract.

### Evidence-file playtest feedback

Players started with June to reconstruct events, identified a discrepancy in Nora’s whereabouts from the access record, considered the emergency key as another possibility and noticed Elias’s transfer lead. They read the documents directly and reported unclear clickability and an unclear Compare action. Hint use and first-time status are unknown.

Made each document an explicit Open button. The optional line-level action quotes the answer and identifies its speaker and line alongside the chosen document. Chrome smoke checks covered both entry points, no preselected document, return focus and unchanged turns. Next observation: can a player find and open a document without prompting?

### Evidence discovery cues

Added a locally bundled two-note chime, remembered mute preference, a filing slip linking to each new document, a New marker and accessible status text. Successful new collection triggers the cues. Headless Chrome at requested widths 1280 and 360 verified the playback event, visual alert, opening the document, muted discovery, replay and resume. Physical speaker output and perceived loudness await human playtesting.

### Responsive document access

Removed the redundant per-answer document control in the side-by-side layout. Narrow screens retain Choose a document and return focus to the invoking answer on close. Chrome verified opening files and responsive control visibility at exact viewport widths of 360, 760, 761 and 1280 CSS pixels. No new open items.

### Playtest acceptance and investigation controls

Players accepted returning via the transcript and evidence, accusation review and cancellation, and the verdict/review flow. Renamed Player file to Profile, grouped utility controls in the header and grouped turns, Hint and Make accusation in a sticky investigation bar. The question list also shows the remaining budget. Chrome at 360×800 and 1280×800 verified both counts after spending a turn, sticky positioning, no horizontal page overflow, hint access, accusation navigation and Profile. No additional resume features requested.

### Post-accusation outcome

Added a persistent result popup after a confirmed, saved accusation, with a success/failure heading, a short reason and Review submission. Chrome verified cancellation, each of the three verdicts, transition to the completed file and deliberate solution reveal remaining separate. No new open items.

### Approved neutral evidence wording

The user approved adopting the Ordrett evidence cards in the official case. Updated five card texts in both case representations; E4 already matched. Recorded version 1.1 in the PRD and UX handoff. The case verifier passed 14 reachable plot states, 149 hint checks and all 126 verdict combinations. The shortest proof route remains four turns.

### UX handoff draft

Consolidated screen references, styling, four player journeys and production state requirements in DESIGN and EXPERIENCE. Both documents’ relative links passed. Open decision for U01: confirm the public application name. The Last Invoice is the case title; Ordrett is the prototype masthead. Architecture and implementation remain separate tasks.

### Final naming and UX handoff

User chose Readback for the game and The North Quay File for its fixed case. Updated player-facing titles and canonical case version 1.2, kept stable identifiers and storage keys, and marked DESIGN and EXPERIENCE final. Title consistency checks passed and the case verifier passed all 126 verdict combinations. Draft PR remains open for owner review.

## 2026-12-03 kl. 18:06 — NorskNoobing

### Oppgave
Resolve the handoff review and prepare Readback for architecture planning.

### Plan
Align the brief, PRD, case metadata, design contracts and prototype. Exercise the save lifecycle, evidence reading and immediate verdict flow.

### Resultat
The North Quay File is the sole shipped case. Profile reflects a single save per account and case. Every verdict marks it Complete. Replay confirmation replaces its save. The briefing and interviews resume at their saved phases. Human evaluation now covers interaction and comprehension without timing or genre-history collection. Recorded the architecture inputs on the U01 task branch in 0b9316e.

Temporary Chrome checks at desktop and narrow window sizes exercised all verdicts, submission review, testimony numbering, unread evidence, focus restoration, replay cancellation and save isolation with a second test fixture. Additional Chrome runs reloaded the page at briefing, investigation and completed review. Case validation passed 14 reachable plot states and 149 hint checks. These prototype checks cover browser-local state. Production persistence, Compose and hosted verification belong to implementation.

### Åpne punkter
[R01 architecture planning](https://github.com/IBE160-2026/G08-holoien-bele/issues/15) is ready. Carry evidence-control discovery and audible cue comfort into [the uncoached human sessions](https://github.com/IBE160-2026/G08-holoien-bele/issues/20).

## 2026-12-03 kl. 18:15 — NorskNoobing

### Oppgave
Merge U01 PR #10 at the user's request once the UI/UX handoff is ready.

### Plan
Review the final scope and evidence against current main, update the PR and use a GitHub merge commit.

### Resultat
Fetched main. The branch included its tip. GitHub reported no conflicts or unresolved review threads. U01 documents and logs passed the whitespace check. The shared C05 vendor copy retains upstream whitespace. Both prototype scripts passed Node syntax checks. The case verifier passed 14 plot states, 149 hint checks and all 126 verdict combinations. The preceding entry records the desktop and narrow Chrome playthroughs. Vercel reported a blocked deployment on the paused project. Compose and hosted application evaluation belong to the production implementation. PR #10 records the final merge outcome.

### Åpne punkter
Follow [R01 architecture planning](https://github.com/IBE160-2026/G08-holoien-bele/issues/15) and [the uncoached discovery-cue check in T01](https://github.com/IBE160-2026/G08-holoien-bele/issues/20).
