# Interview saves and transcript labels

## 2026-12-13 kl. 18:04 — NorskNoobing

### Task

Daniel Holøien and Jakob Saleh Bele requested that interviewing save on spent turns and that the transcript use Q. and A. They also asked why the order of evidence affects Nora’s admission. [Issue #56](https://github.com/IBE160-2026/G08-holoien-bele/issues/56)

### Plan

Trace the player and server actions, check the approved case writing, and exercise witness browsing, paid exchanges, rereads, reload and interrupted saves in Compose.

### Result

The interview now shows each witness’s available questions and presentation costs from the current register. Switching witnesses and reading documents run locally. A new question or evidence response saves the witness, transcript, discoveries, turn cost and any cleared New markers in one transaction. Resuming returns to the witness from the last saved turn. Q. and A. identify testimony in the register and submission review. Presentations display the document title.

The approved case uses the landing record to break Nora’s alibi and the payment report to draw an admission after she acknowledges her return. Showing the payments first gets a deflection, and presenting them again costs another turn. The team asked for the reason behind this sequence. [Authored case example](https://github.com/IBE160-2026/G08-holoien-bele/blob/79de482/.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-spec.md#L603-L615)

The driver reviewed the implementation and the browser regressions. The local Compose production build started with its own PostgreSQL. All 52 affected desktop and mobile Chrome tests passed with two workers and zero retries. The tests observed three witness switches without a progress POST, a single write for June’s question and restoration of June after browsing Nora. Evidence read markers persisted with the next paid action. Node 24 lint and all 15 unit tests passed. [PR #57 and CI results](https://github.com/IBE160-2026/G08-holoien-bele/pull/57/checks)

The first CI run caught two persistence benchmarks that expected witness switches and document reads to write immediately. Commit `2894c8d` updated their setup and assertions to match turn-based saves. All seven persistence and timing tests then passed locally, including save and receipt retention after container recreation.

### Open items

[Issue #56](https://github.com/IBE160-2026/G08-holoien-bele/issues/56) tracks integration of [PR #57](https://github.com/IBE160-2026/G08-holoien-bele/pull/57).

### Transcript formatting follow-up, 19:03

Daniel and Jakob requested that the Presented: prefix use the same bold type as Q. The driver updated the shared transcript renderer and checked both the interview and submission review. Existing presentation prompts retain the original title and spacing.

Local Compose built and started healthy. All 28 confrontation and accusation browser checks passed in desktop and mobile Chrome viewports with zero retries. The checks verified a computed font weight of 700 for the label and 400 for the surrounding prompt. [Issue #60](https://github.com/IBE160-2026/G08-holoien-bele/issues/60) tracks integration through [PR #61](https://github.com/IBE160-2026/G08-holoien-bele/pull/61).

### Production verification of transcript labels

Daniel and Jakob requested the merge and a check of both transcript views on Vercel. Both GitHub checks passed before the driver merged PR #61 as `6bd99bd`. Vercel promoted deployment `dpl_5n7xCzF28EUck5eGsBXo6qx4DkFb` for that commit, and the production readiness endpoint returned HTTP 200.

In Chrome, the driver asked Nora Reed a question, presented *Incident summary*, and checked the interview transcript. After submitting the accusation, the driver checked the same exchanges in submission review. Both views rendered **Presented:** and **Q.** at font weight 700 and the document title at 400 at widths of 1280 px and 360 px. The two disposable verification accounts were removed. [Production evidence on issue #60](https://github.com/IBE160-2026/G08-holoien-bele/issues/60#issuecomment-7677562326)
