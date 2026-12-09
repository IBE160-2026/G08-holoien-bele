# Keyboard readiness in replay and hint tests

## 2026-12-09 kl. 13:23 — NorskNoobing

### Task

Investigate the two mobile failures on [PR #48](https://github.com/IBE160-2026/G08-holoien-bele/actions/runs/48294362152/attempts/1) that passed on rerun. Daniel Holøien and Jakob Saleh Bele share decisions and prompts. Codex ran the investigation using the NorskNoobing account.

### Plan

Compare the failed steps with the register's enabled state, reproduce both failures against local Compose, then verify the keyboard flows under delayed and ordinary startup.

### Result

The register exposes its controls before its pending-command check completes. Enter could reach the June Park button while its selection handler ignored input, or the disabled Hint button immediately after a stale-case refresh. Waiting for the question or dialog after that missed keypress timed out. Briefing entry had the same early-keypress window.

Commit `f94268a` makes the keyboard locators match enabled controls. An isolated Compose build started a healthy app and PostgreSQL. A temporary 750 ms delay in the register's animation-frame callback reproduced the original missing question and missing hint dialog. With the fix, five runs apiece of mobile keyboard replay, stale-tab hints and zero-turn hints passed under that delay. After removing the instrumentation, all 84 desktop and mobile browser tests passed in Chrome on Node 24.23.0 with two workers and zero retries.

### Open items

[PR #50](https://github.com/IBE160-2026/G08-holoien-bele/pull/50) tracks final CI and integration for [issue #49](https://github.com/IBE160-2026/G08-holoien-bele/issues/49).
