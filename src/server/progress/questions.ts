import type definition from "../../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";
import type { ActiveView, Testimony } from "@/shared/progress";

type Question = (typeof definition)["questions"][number];
type BaseSave = { turns: number; collected: string[]; transcript: ({ [K in keyof Testimony]: Testimony[K] } & { responseId: string })[] };
export type RegisterSave = BaseSave & { phase: "register"; selectedWitnessId: string | null; unread: string[]; flags: string[] };
export type InvestigationSave = (BaseSave & { phase: "briefing" }) | RegisterSave;

function qualifies(save: RegisterSave, required: string[]) {
  return required.every(key => save.collected.includes(key) || save.flags.includes(key));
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
  const discovered = [...new Set(answer.grant_evidence)].filter(id => !save.collected.includes(id));
  const line = 1 + 2 * save.transcript.filter(entry => entry.witnessId === witnessId).length;
  return {
    ...save, turns: save.turns - 1, collected: [...save.collected, ...discovered], unread: [...save.unread, ...discovered],
    flags: [...new Set([...save.flags, ...answer.set_flags])],
    transcript: [...save.transcript, { witnessId: question.character_id, questionId: question.id, responseId: answer.id, line, prompt: question.prompt, answer: answer.text }],
  };
}
