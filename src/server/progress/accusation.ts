import type { Verdict } from "@/shared/progress";
import type { RegisterSave } from "./questions";
import type definition from "../../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";

export type CompletedSave = Omit<RegisterSave, "phase"> & {
  phase: "complete";
  submission: { witnessId: string; evidenceIds: string[] };
  verdict: Verdict;
};

export function accuse(data: typeof definition, save: RegisterSave, witnessId: unknown, evidenceIds: unknown): CompletedSave | null {
  if (typeof witnessId !== "string" || !data.characters.some(witness => witness.id === witnessId)
    || !Array.isArray(evidenceIds) || evidenceIds.length > 3 || new Set(evidenceIds).size !== evidenceIds.length
    || !evidenceIds.every(id => typeof id === "string" && save.collected.includes(id))) return null;

  const exactProof = evidenceIds.length === data.required_proof.length && data.required_proof.every(id => evidenceIds.includes(id));
  const verdict = witnessId !== data.culprit_id ? "wrong-culprit" : exactProof ? "fully-proved" : "insufficient-proof";
  return { ...save, phase: "complete", submission: { witnessId, evidenceIds: [...evidenceIds] }, verdict };
}
