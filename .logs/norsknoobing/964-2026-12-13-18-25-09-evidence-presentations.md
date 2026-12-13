# Nora’s admission and one presentation per interviewee

## 2026-12-13 kl. 18:25 — NorskNoobing

### Task

Daniel Holøien and Jakob Saleh Bele revised the case rule. Presenting both the landing record and payment report to Nora should earn her admission in either order. Each interviewee can receive each document once. A gray Present button should explain why another presentation is unavailable. [Decision in #58](https://github.com/IBE160-2026/G08-holoien-bele/issues/58)

### Plan

Revise the authored case and its verifier, enforce the rule from recorded testimony, exercise the reader with a mouse and keyboard, and verify that earlier saves can finish the case.

### Result

Case 1.3 grants the same recorded admission on the second corroborating document in either order. Only documents presented to Nora count toward her admission. Players can reread each answer and can independently present the same document to another interviewee. The used control is gray and explains its state on hover and keyboard focus. Touch layouts show the explanation directly.

The case model verified 18 reachable plot states, 189 hint checks and all 126 accusation combinations. All 16 unit tests and 25 HTTP tests passed. Local Compose built the application, registered case 1.3 alongside 1.2 and started healthy with local PostgreSQL. The HTTP suite verified that an older player who already showed both documents receives the admission without losing a turn or changing prior testimony. Completed 1.2 reviews and historical receipts remained available. The browser and retained-save results are recorded on [PR #57](https://github.com/IBE160-2026/G08-holoien-bele/pull/57).

### Open items

[Issue #58](https://github.com/IBE160-2026/G08-holoien-bele/issues/58) tracks integration alongside the [turn-based saves in #56](https://github.com/IBE160-2026/G08-holoien-bele/issues/56). Production rollout requires registering the new case version before deploying the application.
