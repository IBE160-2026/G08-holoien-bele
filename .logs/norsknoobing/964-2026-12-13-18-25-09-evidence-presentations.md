# Nora’s admission and one presentation per interviewee

## 2026-12-13 kl. 18:25 — NorskNoobing

### Task

Daniel Holøien and Jakob Saleh Bele revised the case rule. Presenting both the landing record and payment report to Nora should earn her admission in either order. Each interviewee can receive each document once. A gray Present button should explain why another presentation is unavailable. [Decision in #58](https://github.com/IBE160-2026/G08-holoien-bele/issues/58)

### Plan

Revise the authored case and its verifier, enforce the rule from recorded testimony, exercise the reader with a mouse and keyboard, and verify that earlier saves can finish the case.

### Result

Case 1.3 grants the same recorded admission on the second corroborating document in either order. Only documents presented to Nora count toward her admission. Players can reread each answer and can independently present the same document to another interviewee. The used control is gray and explains its state on hover and keyboard focus. Touch layouts show the explanation directly.

The case model verified 18 reachable plot states, 189 hint checks and all 126 accusation combinations. All 16 unit tests and 25 HTTP tests passed. Local Compose built the application, registered case 1.3 alongside 1.2 and started healthy with local PostgreSQL. The HTTP suite verified that an older player who already showed both documents receives the admission without losing a turn or changing prior testimony. Completed 1.2 reviews and historical receipts remained available. The browser and retained-save results are recorded on [PR #57](https://github.com/IBE160-2026/G08-holoien-bele/pull/57).

### Production release and verification

At the team's request, the driver checked the seven existing production migration hashes against Git, registered case 1.3 alongside 1.2 in Supabase, and recorded the Git hash of migration 0007 and its journal timestamp in the same transaction. A fresh read confirmed both the new registry digest and the eighth migration entry. Both checks on the reviewed head passed, and PR #57 merged with merge commit `37c0b95`. Vercel promoted deployment `dpl_6BvM1ee4qJHUcXbsfuDo1mZ2xiP2` from that commit to the public alias. The readiness endpoint passed.

On the public app, desktop Chrome presented the landing record first and mobile-emulated Chrome presented the payment report first. Nora confessed on the second record in both runs, with exactly one admission and eight turns remaining. In each run, both documents were independently available to Nora, Elias and June. Each used control rendered gray and explained its disabled state. Keyboard activation and free review produced zero extra progress requests. Both saved views and all six disabled controls per player survived reload. Both disposable players were removed. [Live verification on #58](https://github.com/IBE160-2026/G08-holoien-bele/issues/58#issuecomment-7677015665)

### Open items

None for this release.
