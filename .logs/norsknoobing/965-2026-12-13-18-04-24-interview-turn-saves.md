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
