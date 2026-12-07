import "server-only";
import type { ActiveView, EvidenceId } from "@/shared/progress";
import { northQuayCase } from "@/server/cases/north-quay";

export interface BriefingSave {
  phase: "briefing";
  turns: number;
  collected: EvidenceId[];
  transcript: [];
}

export function openBriefing(): BriefingSave {
  const data = northQuayCase();
  return { phase: "briefing", turns: data.starting_turns, collected: [...data.initial_evidence], transcript: [] };
}

export function briefingView(attemptId: string, version: string, save: BriefingSave): ActiveView {
  const data = northQuayCase();
  if (version !== data.version) throw new Error("Pinned case version is unavailable");
  return {
    phase: save.phase, attemptId, caseVersion: version, briefing: data.player_briefing, turns: save.turns,
    selectedWitnessId: null, witnesses: [], questions: [], transcript: save.transcript,
    evidence: save.collected.map(id => {
      const item = data.evidence.find(item => item.id === id);
      if (!item) throw new Error("Unknown saved document");
      return { id, title: item.title, text: item.text, unread: false };
    }),
  };
}
