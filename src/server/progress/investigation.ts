import "server-only";
import type { ActiveView, EvidenceId, Testimony } from "@/shared/progress";
import { northQuayCase } from "@/server/cases/north-quay";

// Story 2 briefings have no selection, unread list or flags yet.
type BaseSave = { turns: number; collected: EvidenceId[]; transcript: { [K in keyof Testimony]: Testimony[K] }[] };
export type InvestigationSave = BaseSave & (
  | { phase: "briefing" }
  | { phase: "register"; selectedWitnessId: string | null; unread: EvidenceId[]; flags: string[] }
);

export function openBriefing(): InvestigationSave {
  const data = northQuayCase();
  return { phase: "briefing", turns: data.starting_turns, collected: [...data.initial_evidence], transcript: [] };
}

function pinnedCase(version: string) {
  const data = northQuayCase();
  if (version !== data.version) throw new Error("Pinned case version is unavailable");
  return data;
}

export function transition(version: string, save: InvestigationSave, action: { type: string; witnessId?: unknown }): InvestigationSave | null {
  const data = pinnedCase(version);
  if (action.type === "enter-register" && Object.keys(action).length === 1 && save.phase === "briefing") {
    return { ...save, phase: "register", selectedWitnessId: null, unread: [], flags: [...data.initial_flags] };
  }
  if (action.type === "select-witness" && Object.keys(action).length === 2 && save.phase === "register"
    && typeof action.witnessId === "string" && data.characters.some(person => person.id === action.witnessId)) {
    return action.witnessId === save.selectedWitnessId ? save : { ...save, selectedWitnessId: action.witnessId };
  }
  return null;
}

export function playerState(attemptId: string, version: string, save: InvestigationSave): ActiveView {
  const data = pinnedCase(version);
  return {
    phase: save.phase, attemptId, caseVersion: version, briefing: data.player_briefing, turns: save.turns,
    selectedWitnessId: save.phase === "register" ? save.selectedWitnessId : null,
    witnesses: save.phase === "register" ? data.characters.map(({ id, name, role }) => ({ id, name, role })) : [],
    questions: [], transcript: save.transcript,
    evidence: save.collected.map(id => {
      const item = data.evidence.find(item => item.id === id);
      if (!item) throw new Error("Unknown saved document");
      return { id, title: item.title, text: item.text, unread: save.phase === "register" && save.unread.includes(id) };
    }),
  };
}
