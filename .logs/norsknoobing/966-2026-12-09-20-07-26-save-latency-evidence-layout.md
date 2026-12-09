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
| Current Vercel production, Virginia functions and Stockholm database | 1,970 ms | 1,964–2,005 ms |
| Local Compose before the change | 11 ms | 10–15 ms |
| Staged Vercel, Stockholm functions and the same Stockholm database | 78.5 ms | 70–104 ms |

The unpromoted Stockholm deployment used the same player and transaction code as production, the proposed CSS and region setting, and its own HTTPS form origin for the protected test. In each run the entire save survived reload with the evidence and 11 turns. Both disposable hosted accounts were removed and the temporary Vercel automation credential was revoked. The protected stage had no production aliases.

Before the fix, Chrome split Open across two or three lines on the evidence row for the landing record. With commit `a784f9f`, Open stayed on one line, title words stayed intact and the page fit at widths of 320, 360, 600, 761, 800, 1000, 1150 and 1280 px. All 86 local Playwright browser checks passed with two workers and zero retries. The PR adds automated assertions for wrapping in both narrow and sidebar layouts.

### Open items

[Issue #53](https://github.com/IBE160-2026/G08-holoien-bele/issues/53) tracks integration and live verification after merge. The PR keeps the existing one-command-at-a-time save behavior.
