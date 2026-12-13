# Case-model validation: The North Quay File

Status: PASS for the approved authoring model. Human case approval recorded on 2026-12-13.

- Input: `case-data.json`, version `1.3`.
- Input SHA-256 (BOM-free UTF-8 text, LF-normalized): `78b8cb2a848d79c50e4aaf5da6515cdbf911aa854bd43bfc00df40d64bd61ff0`.
- The readable case snapshot and all rendered evidence, response, hint, briefing and solution text match the authored data.
- Run: `python verify_case_spec.py` from this directory, or invoke it by path.
- Structural checks: three characters, six evidence items, two initial supporting items, four discovered items, 18 questions, 18 confrontation pairs and unique action/response IDs.
- Reachable plot states: 18. Minimum-cost search collapses cost-only exchanges because no unlock condition depends on their history; it does not claim to enumerate all transcript permutations.
- Hint checks: 189 plot-state/remaining-turn combinations. At positive turns, guidance targets a legal progress-producing action or a fully supported accusation; at zero it targets review.
- Both orders of the landing and payment records produced the admission on the second presentation, with eight turns left. Each record remained available to another interviewee. Duplicate presentations were blocked and both recorded answers remained free to review.
- Historical questions, hints after an ordinary spent turn and review at zero turns passed their checks.
- Verdict classification covers all 126 permitted culprit/evidence-set combinations across the six items: 84 wrong-culprit, 41 insufficient-proof and exactly one fully-proved combination. This checks the authored rule, not application endpoints.

## Shortest proof route

E-Q2 -> J-Q2 -> C-nora-E3 -> C-nora-E4 (4 turns; 8 remaining).

## Example nine-turn investigation

| Action | Delivered response | Cost | Turns left |
|---|---|---|---|
| N-Q1 | N-Q1-initial | 1 | 11 |
| J-Q1 | J-Q1-answer | 1 | 10 |
| J-Q2 | J-Q2-answer | 1 | 9 |
| J-Q3 | J-Q3-answer | 1 | 8 |
| E-Q1 | E-Q1-answer | 1 | 7 |
| E-Q2 | E-Q2-answer | 1 | 6 |
| C-nora-E3 | C-nora-E3-return | 1 | 5 |
| N-F1 | N-F1-before-admission | 1 | 4 |
| C-nora-E4 | C-nora-E4-admission | 1 | 3 |

## Limits

This verifier covers the deterministic authoring model. Application tests cover browser, database and concurrency behaviour. The playtest tracker records player feedback. The case specification records the approval for this revision.
