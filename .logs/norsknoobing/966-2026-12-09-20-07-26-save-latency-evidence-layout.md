# Save latency and evidence wrapping

## 2026-12-09 kl. 20:07 — NorskNoobing

### Task

Investigate the wait after gameplay actions on Vercel, compare it with Docker Compose, and keep the evidence file's Open buttons on one line. Daniel Holøien and Jakob Saleh Bele share project decisions and prompts. The user selected latency and layout as the scope of [PR #54](https://github.com/IBE160-2026/G08-holoien-bele/pull/54).

### Plan

Time the visible saving status in Chrome during the same 14 actions in each environment, compare evidence rows at eight widths, then reload and compare the full persisted player view.

### Result

The timed sequence selected June, asked her first evidence question, then switched witnesses twelve times. Each interval ran from appearance to disappearance of the saving status in the rendered register. The application serialized the commands and acknowledged each save in all three environments.

| Environment | Median | Range |
| --- | ---: | ---: |
| Vercel production before #54, Virginia functions and Stockholm database | 1,970 ms | 1,964–2,005 ms |
| Local Compose before the change | 11 ms | 10–15 ms |
| Staged Vercel, Stockholm functions and the same Stockholm database | 78.5 ms | 70–104 ms |
| Vercel production after #54, Stockholm functions and Stockholm database | 105 ms | 100–247 ms |

The unpromoted Stockholm deployment used the same player and transaction code as production, the proposed CSS and region setting, and its own HTTPS form origin for the protected test. In each run the entire save survived reload with the evidence and 11 turns. Both disposable hosted accounts were removed and the temporary Vercel automation credential was revoked. The protected stage had no production aliases.

Before the fix, Chrome split Open across two or three lines on the evidence row for the landing record. With commit `a784f9f`, Open stayed on one line, title words stayed intact and the page fit at widths of 320, 360, 600, 761, 800, 1000, 1150 and 1280 px. All 86 local Playwright browser checks passed with two workers and zero retries. The PR adds automated assertions for wrapping in both narrow and sidebar layouts.

### Live verification after merge

At the user's request, the driver reviewed the final diff and both passing GitHub checks, then merged #54 with merge commit `79de482`. Vercel promoted that exact commit to the [public app](https://g08-holoien-bele.vercel.app) in Stockholm (`arn1`). The readiness endpoint returned HTTP 200.

The same 14 actions reduced the median visible save wait by 95% against the pre-merge production run. After reload the complete saved player view matched, including the landing record, selected witness and 11 remaining turns. The disposable account was removed.

All three Open labels occupied one line at each of the eight widths listed above. “Landing and intercom record” wrapped between whole words when space was tight, including at 320 px. The page fit horizontally at every width. The driver recorded the [production measurements on #53](https://github.com/IBE160-2026/G08-holoien-bele/issues/53#issuecomment-7562952239).

### Open items

None for [issue #53](https://github.com/IBE160-2026/G08-holoien-bele/issues/53).

## 2026-12-13 kl. 18:48 — NorskNoobing

### Task and plan

Daniel and Jakob requested a relevance check of the three open documentation PRs and authorized merge commits after both checks pass. The driver compared each diff with main and checked the public links and issue status.

### Result

The December 9 measurement above included writes on witness switches. [PR #57](https://github.com/IBE160-2026/G08-holoien-bele/pull/57) subsequently made those switches local. The 105 ms figure documents the effect of moving the functions to Stockholm on the version tested.

[PR #51](https://github.com/IBE160-2026/G08-holoien-bele/pull/51) preserves the pre-release traffic checks. [PR #52](https://github.com/IBE160-2026/G08-holoien-bele/pull/52) adds the playable URL to the README and documents the first production release. Both the homepage and readiness route returned HTTP 200 during this review. [PR #55](https://github.com/IBE160-2026/G08-holoien-bele/pull/55) preserves the live latency and wrapping measurements. Each PR carries its own final CI results and merge record.
