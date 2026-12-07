# Brief reconciliation

This records the November 8 comparison. See [NFR-3](prd.md#cross-cutting-requirements) for the current delivery policy.

- **Source:** `.docs/planning-artifacts/briefs/brief-G08-holoien-bele-2026-09-16/brief.md` (updated 2026-11-08)
- **Compared with:** this workspace's `prd.md` and `addendum.md`
- **Result:** No material source requirement is missing or contradicted.

## Preserved intent and scope

The PRD preserves the approachable, short introduction to detective games for crime-fiction fans and newcomers. Approximately 15 minutes remains a pacing target without a countdown. It preserves the modest player-need hypothesis and avoids a uniqueness or market-gap claim. English, the police-station setting, one authored case, three characters and desktop-first use remain explicit.

The six-item starting evidence target, one three-item proof set, 12 shared turns, free switching/review, automatic clue collection, state-dependent disclosures, early accusation, zero-turn deliberation, terminal verdicts and deliberate solution reveal are all carried forward. FR-1 through FR-15 provide observable acceptance conditions rather than replacing these rules with general goals.

The eight brief acceptance criteria are covered: key-free Compose play (NFR-2); account isolation (FR-1/FR-2); turn accounting and retry safety (FR-9/NFR-1); exhausted-budget behaviour (FR-10); clue/follow-up unlocks (FR-6/FR-7/FR-8); resume (FR-3); accusation limits and verdicts (FR-11/FR-12); requested solution reveal (FR-13).

Local PostgreSQL/Compose, Vercel main/PR deployments, Supabase for hosted development/testing, the same code/schema, free infrastructure, separate installation data, and established authentication are preserved. The no-runtime-AI baseline and explicit exclusions remain intact. The PRD does not require the optional case-pattern roadmap, and no variation implementation is silently introduced.

Agent-before-human testing, three uncoached external human playtests, student verification, timing/confusion/verdict observations, the 2026-11-21 near-complete target, 2026-12-05 submission and deliberately open weekly hours are retained. The assessment split and no-oral-exam clarification are preserved.

## Approved refinements, not contradictions

The PRD/addendum explicitly identify later user-approved choices: hints; free unchanged confrontation responses; accusation/restart confirmations; retaining both active and most recently completed attempts; a serious non-graphic murder story; specific browser/keyboard usability checks; initial 12-session agent plan; and the local two-second response target. These refine the brief without restoring AI or generator scope.

## Remaining work

No corrective change is required from this reconciliation. Case authorship, architecture, concrete test environment and agent tooling remain explicit downstream tasks rather than unresolved product assumptions.
