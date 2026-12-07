import type definition from "../../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";
import type { ActiveView, Testimony } from "@/shared/progress";

import type { CompletedSave } from "./accusation";

type CaseData = typeof definition;
type Confrontation = CaseData["confrontations"][number];
type Response = CaseData["questions" | "confrontations"][number]["responses"][number];
type Question = (typeof definition)["questions"][number];
type BaseSave = { turns: number; collected: string[]; transcript: ({ [K in keyof Testimony]: Testimony[K] } & { responseId: string })[] };
export type RegisterSave = BaseSave & { phase: "register"; selectedWitnessId: string | null; unread: string[]; flags: string[] };
export type InvestigationSave = (BaseSave & { phase: "briefing" }) | RegisterSave | CompletedSave;

function qualifies(save: RegisterSave, required: string[]) {
  return required.every(key => save.collected.includes(key) || save.flags.includes(key));
}

export function selectHint(rules: CaseData["hint_rules"], save: RegisterSave): string {
  const tokens = new Set([...save.collected, ...save.flags]);
  const rule = rules.find(candidate =>
    (candidate.turns_eq === null || candidate.turns_eq === save.turns)
    && candidate.requires_all.every(token => tokens.has(token))
    && candidate.requires_none.every(token => !tokens.has(token)));
  if (!rule) throw new Error("Case has no matching hint");
  return rule.text;
}

export function availableQuestions(questions: Question[], save: RegisterSave): ActiveView["questions"] {
  return questions.filter(q => q.character_id === save.selectedWitnessId && qualifies(save, q.requires_all))
    .map(q => ({ id: q.id, prompt: q.prompt, cost: save.transcript.some(line => line.questionId === q.id) ? 0 : 1 }));
}

export function askQuestion(questions: Question[], save: RegisterSave, witnessId: unknown, questionId: unknown): RegisterSave | null {
  if (!witnessId || witnessId !== save.selectedWitnessId) return null;
  const question = questions.find(q => q.character_id === witnessId && q.id === questionId);
  if (!question) return null;
  if (save.transcript.some(entry => entry.questionId === question.id)) return save;
  if (save.turns <= 0 || !qualifies(save, question.requires_all)) return null;
  const answer = question.responses.find(response => qualifies(save, response.requires_all));
  if (!answer) return null;
  return recordExchange(save, answer, { witnessId: question.character_id, questionId: question.id, prompt: question.prompt });
}

function recordExchange(save: RegisterSave, answer: Response, prompt: Omit<Testimony, "line" | "answer">): RegisterSave {
  const discovered = [...new Set(answer.grant_evidence)].filter(id => !save.collected.includes(id));
  const line = 1 + 2 * save.transcript.filter(entry => entry.witnessId === prompt.witnessId).length;
  return {
    ...save, turns: save.turns - 1, collected: [...save.collected, ...discovered], unread: [...save.unread, ...discovered],
    flags: [...new Set([...save.flags, ...answer.set_flags])],
    transcript: [...save.transcript, { ...prompt, responseId: answer.id, line, answer: answer.text }],
  };
}

// Authored priority selects a response before considering its delivery history.
// This keeps the most advanced eligible branch as the free replay target.
function presentation(pairs: Confrontation[], save: RegisterSave, evidenceId: string) {
  if (!save.collected.includes(evidenceId)) return null;
  const pair = pairs.find(entry => entry.character_id === save.selectedWitnessId && entry.evidence_id === evidenceId);
  const response = pair?.responses.find(branch => qualifies(save, branch.requires_all));
  if (!response) return null;
  const previous = save.transcript.find(entry => entry.responseId === response.id);
  return { response, previous };
}

export function presentationTerms(pairs: Confrontation[], save: RegisterSave, evidenceId: string) {
  const offer = presentation(pairs, save, evidenceId);
  if (!offer) return undefined;
  if (offer.previous) return { cost: 0 as const, previousLine: offer.previous.line };
  // A new branch still costs a turn. At exhaustion, link to the saved
  // exchange independently so reading it never invokes that branch.
  const historical = save.turns === 0 && save.transcript.findLast(entry =>
    entry.witnessId === save.selectedWitnessId && entry.evidenceId === evidenceId);
  return historical ? { cost: 1 as const, previousLine: historical.line } : { cost: 1 as const };
}

export function confront(data: CaseData, save: RegisterSave, witnessId: unknown, evidenceId: unknown): RegisterSave | null {
  if (typeof witnessId !== "string" || witnessId !== save.selectedWitnessId || typeof evidenceId !== "string") return null;
  const offer = presentation(data.confrontations, save, evidenceId);
  if (!offer) return null;
  if (offer.previous) return save;
  if (save.turns <= 0) return null;
  const document = data.evidence.find(item => item.id === evidenceId);
  if (!document) return null;
  return recordExchange(save, offer.response, { witnessId, evidenceId, prompt: `Presented: ${document.title}` });
}
