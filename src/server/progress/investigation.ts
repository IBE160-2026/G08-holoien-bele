import "server-only";
import type { CaseSolution, EvidenceCard, PlayerView, SubmissionReview, Testimony } from "@/shared/progress";
import { northQuayCase } from "@/server/cases/north-quay";

import { accuse } from "./accusation";
import { askQuestion, availableQuestions, confront, presentationTerms, selectHint, type InvestigationSave } from "./questions";
export type { InvestigationSave } from "./questions";

export function openBriefing(): InvestigationSave {
  const data = northQuayCase();
  return { phase: "briefing", turns: data.starting_turns, collected: [...data.initial_evidence], transcript: [] };
}

function pinnedCase(version: string) {
  const data = northQuayCase();
  if (version !== data.version) throw new Error("Pinned case version is unavailable");
  return data;
}

export function registerHint(version: string, save: Extract<InvestigationSave, { phase: "register" }>) {
  return selectHint(pinnedCase(version).hint_rules, save);
}

export function transition(version: string, save: InvestigationSave, action: { type: string; witnessId?: unknown; questionId?: unknown; evidenceId?: unknown; evidenceIds?: unknown }): InvestigationSave | null {
  const data = pinnedCase(version);
  const replace = save.phase === "complete" ? "replay" : "restart";
  if (action.type === replace && Object.keys(action).length === 1) {
    return openBriefing();
  }
  if (action.type === "enter-register" && Object.keys(action).length === 1 && save.phase === "briefing") {
    return { ...save, phase: "register", selectedWitnessId: null, unread: [], flags: [...data.initial_flags] };
  }
  if (action.type === "select-witness" && Object.keys(action).length === 2 && save.phase === "register"
    && typeof action.witnessId === "string" && data.characters.some(person => person.id === action.witnessId)) {
    return action.witnessId === save.selectedWitnessId ? save : { ...save, selectedWitnessId: action.witnessId };
  }
  if (save.phase === "register" && action.type === "accuse" && Object.keys(action).length === 3) {
    return accuse(data, save, action.witnessId, action.evidenceIds);
  }
  if (save.phase === "register" && action.type === "ask" && Object.keys(action).length === 3) {
    return askQuestion(data.questions, save, action.witnessId, action.questionId);
  }
  if (save.phase === "register" && action.type === "confront" && Object.keys(action).length === 3) {
    return confront(data, save, action.witnessId, action.evidenceId);
  }
  if (save.phase === "register" && action.type === "read-evidence" && Object.keys(action).length === 2
    && typeof action.evidenceId === "string" && save.collected.includes(action.evidenceId)) {
    return save.unread.includes(action.evidenceId) ? { ...save, unread: save.unread.filter(id => id !== action.evidenceId) } : save;
  }
  return null;
}

function transcript(save: InvestigationSave): Testimony[] {
  return save.transcript.map(({ witnessId, questionId, evidenceId, line, prompt, answer }) =>
    ({ witnessId, questionId, evidenceId, line, prompt, answer }));
}

function documents(data: ReturnType<typeof pinnedCase>, save: InvestigationSave): EvidenceCard[] {
  return save.collected.map(id => {
    const item = data.evidence.find(item => item.id === id);
    if (!item) throw new Error("Unknown saved document");
    const presentation = save.phase === "register" ? presentationTerms(data.confrontations, save, id) : undefined;
    return { id, presentation, title: item.title, text: item.text, unread: save.phase !== "briefing" && save.unread.includes(id) };
  });
}

export function submissionReview(version: string, save: Extract<InvestigationSave, { phase: "complete" }>): SubmissionReview {
  const data = pinnedCase(version);
  return { submission: save.submission, witnesses: data.characters.map(({ id, name }) => ({ id, name })),
    transcript: transcript(save), evidence: documents(data, save) };
}

export function caseSolution(version: string): CaseSolution {
  const data = pinnedCase(version);
  return { culprit: data.characters.find(person => person.id === data.culprit_id)!.name,
    proof: data.required_proof.map(id => data.evidence.find(document => document.id === id)!.title),
    explanation: data.solution_text };
}

export function playerState(attemptId: string, version: string, save: InvestigationSave): PlayerView["state"] {
  if (save.phase === "complete") return { phase: "complete" };
  const data = pinnedCase(version);
  return {
    phase: save.phase, attemptId, caseVersion: version, briefing: data.player_briefing, turns: save.turns,
    selectedWitnessId: save.phase === "register" ? save.selectedWitnessId : null,
    witnesses: save.phase === "register" ? data.characters.map(({ id, name, role }) => ({ id, name, role })) : [],
    questions: save.phase === "register" ? availableQuestions(data.questions, save) : [],
    transcript: transcript(save),
    evidence: documents(data, save),
  };
}
