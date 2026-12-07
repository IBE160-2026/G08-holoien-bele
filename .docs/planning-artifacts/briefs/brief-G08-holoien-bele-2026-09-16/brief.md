---
title: "Product Brief: Readback"
status: final
created: 2026-09-16
updated: 2026-12-07
---

# Readback

## Product and audience

A short, English-language detective game for crime-fiction fans, including players new to detective games, who want to try questioning suspects and connecting evidence. Set in a police station, the game presents one fixed authored murder mystery with three interviewable characters, including the culprit. The tone is serious, the writing is easy to understand, and graphic descriptions/imagery are excluded. Players choose questions, expose contradictions and build an evidence-backed accusation.

Players can try a self-contained investigation at their own pace. The central question for playtesting is whether they can build and explain their own accusation.

Desktop and laptop browsers are primary, with a basic responsive layout for phones.

## Core experience

1. Read the case briefing and initial evidence.
2. Select questions for any of the three characters, switching freely between them.
3. Collect revealed clues automatically and use evidence to confront explanations and unlock follow-ups.
4. Select a culprit and up to three supporting evidence items, submit an accusation and receive a verdict.

Each attempt starts with 12 shared turns, subject to adjustment after playtesting. A new question, follow-up or confrontation exchange costs one turn, including an unsuccessful confrontation. Switching characters, rereading responses, reviewing evidence, repeating unchanged confrontation responses and requesting hints are free. Locked questions remain hidden. Technical errors do not consume extra turns. At zero turns, new exchanges stop but review, hints and accusation remain available.

Free, prewritten hints guide players without revealing the culprit or required proof set. Repeated requests show the same hint until progress changes; zero-turn hints support reviewing collected material. Exact progress conditions and hint selection belong in the approved case specification.

The initial content target is six collectible evidence items: three key items required to prove the case and three supporting or inconclusive items. Full victory requires the correct culprit and the single authored set of all three key items. Players may accuse at any time, including with fewer items. Submitting ends the attempt with one of three outcomes: wrong culprit, correct culprit with insufficient proof, or fully proved. Feedback distinguishes culprit identification from proof; the full solution remains behind a post-verdict "Reveal solution" button.

## Required scope and optional additions

**Required delivery:** One complete fixed case with selectable questions and prewritten responses, evidence-dependent testimony, the turn budget, evidence-backed verdicts, accounts, saved progress and player-requested hints. The entire core flow requires no AI key or paid account.

**Outside required scope:** AI dialogue, free-text questioning, case variations, entirely AI-generated plots, alternative valid evidence sets, email verification, social login and email-based password recovery. Optional additions are unlikely to be implemented and receive no planned development time. If variations are later pursued, start with two or three authored patterns; generated plots remain a further extension.

AI-assisted development and testing remain part of the project; runtime AI is optional. Ship The North Quay File as the sole authored case. Identify each case by a stable ID and version. Load its cast, evidence, exchanges, budget, hints and proof rules from its definition so another authored case can use the same screens and engine.

With only *The North Quay File*, players can open or resume the case directly from Profile. A separate case selection screen would add a click without offering a choice. If the game later includes a second case, that screen could let players resume one investigation or start another.

AI-assisted case creation is another possible extension. Authors could use an existing case pattern to draft motives, testimony and clues with AI. Before publishing a case, they would check that the testimony fits the evidence and playtest a route to the solution within the turn budget. The approved clues and solution would then stay fixed during play.

## Accounts and delivery

Players register with a username and password. Each account has one save per case. Resume returns to the briefing until the player enters the interview register, then restores the investigation. Any confirmed accusation marks the case Complete. Profile offers Replay. Confirming replaces only that case’s save and opens a fresh briefing. Cancelling preserves the save. Submission review and voluntary solution reveal are available immediately after the verdict. Players can access only their own saves.

PostgreSQL stores accounts, login sessions and the state needed to resume and assess attempts. Use an established authentication framework or library. The fullstack website and local PostgreSQL must start through one `docker-compose.yml`, including required initialization and case data, without separately installed application runtimes or database software. Document any configuration; the local game must run without external service credentials.

Use Docker Compose with local PostgreSQL for pre-deployment testing. Publish production from `main` on Vercel with Supabase PostgreSQL on the free tier. Both environments use the same application code and schema and have independent accounts and saves. The [PRD](../../prds/prd-G08-holoien-bele-2026-11-08/prd.md#cross-cutting-requirements) defines the delivery requirements.

## Success criteria and playtesting

The functional acceptance criteria are:

1. From a clean checkout, `docker compose up --build` starts the complete game and database after documented local configuration, and the fixed case is playable without an API key or paid account.
2. Players can register and log in; a user cannot read or change another user's attempt.
3. Each completed new question or confrontation consumes exactly one of the initial 12 turns; switching and rereading are free, and technical failures or retries do not charge extra turns.
4. At zero turns, further questioning is blocked while review and accusation remain available.
5. Relevant answers and confrontations automatically collect the intended clues and unlock the intended follow-ups.
6. Reloading or logging back in restores the same transcript, evidence, remaining turns and character state.
7. Accusations accept at most three evidence items, end the attempt and produce the correct one of the three verdict outcomes under the authored proof rule.
8. The full solution is revealed only when requested after the verdict.

Start with six blind and six directed AI-agent sessions. Students verify findings, fix blockers and rerun affected scenarios before human testing. Three people outside the team play without coaching. Observe which controls they use, whether they notice and open new evidence, and how they explain their verdict before revealing the solution. When at least two encounter the same confusion, revise the affected control, cue, interaction or wording and retest it. Record observations, changes and retest outcomes. Completion time and prior genre experience are outside the evaluation.

## Schedule and assessment

Both code/functionality and the group reflection are due **15 December 2026 at 15:00 (Oslo time)**. Allow time before submission for final checks, corrections and reflection. Weekly team hours remain open.

The portfolio comprises code/functionality (70%) and group reflection (30%); there is no oral examination. See [addendum.md](addendum.md) for assessment obligations, sources and implementation context.

## Remaining planning decisions

The approved case is version 1.2. The [PRD readiness register](../../prds/prd-G08-holoien-bele-2026-11-08/prd.md#implementation-readiness) links the case and finalized UX contracts. Architecture planning comes next, followed by implementation stories.
