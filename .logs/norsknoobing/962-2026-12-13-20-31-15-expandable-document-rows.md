# Expandable documents on desktop and mobile

## 2026-12-13 kl. 20:31 — NorskNoobing

### Task

Daniel Holøien and Jakob Saleh Bele asked for expandable document titles, removal of the document-opening and switching buttons and the mobile transcript picker, and a hint naming the witness who can receive a document. [Issue #65](https://github.com/IBE160-2026/G08-holoien-bele/issues/65)

### Plan

Update the shared evidence file in the briefing, interview and submission review. Preserve free reading, per-witness presentation rules, keyboard access and filing notices. Verify both supported screen layouts in the production Compose build with local PostgreSQL.

### Result

Commit `17034d1` makes each title toggle its own text and closes the previously expanded row. The filing slip links to the new title and moves keyboard focus there. The selected witness’s name appears in the interview hint and presentation confirmation. The coordinator checked the final diff and inspected the expanded landing record in Chrome 159 at 1280 × 800 and in a touch-emulated mobile viewport at 360 × 800. Both showed the complete evidence and presentation control without horizontal overflow.

All 86 desktop and mobile Compose browser checks passed with zero retries, including switching documents, changing witnesses, cancelling a presentation, the one-turn charge and rereading used evidence. The three affected persistence and timing tests passed. Opening unread evidence took 9–12 ms in 20 local samples. Repository lint, generated route types, TypeScript and 16 unit tests passed. [PR #66](https://github.com/IBE160-2026/G08-holoien-bele/pull/66)

### Open items

[Issue #65](https://github.com/IBE160-2026/G08-holoien-bele/issues/65) tracks integration. The external human sessions remain with the team in [issue #20](https://github.com/IBE160-2026/G08-holoien-bele/issues/20).
