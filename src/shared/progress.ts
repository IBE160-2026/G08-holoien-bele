/** The canonical identifier is stable across editorial changes to the case title. */
export const NORTH_QUAY_CASE = "the-last-invoice" as const;
export type CaseId = string;
export type WitnessId = string;
export type EvidenceId = string;
export type SlotRevision = number;

export type ProgressAction =
  | { type: "open" | "enter-register" | "restart" | "replay" }
  | { type: "select-witness"; witnessId: WitnessId }
  | { type: "read-evidence"; evidenceId: EvidenceId }
  | { type: "ask"; witnessId: WitnessId; questionId: string; readEvidenceIds?: EvidenceId[] }
  | { type: "confront"; witnessId: WitnessId; evidenceId: EvidenceId; readEvidenceIds?: EvidenceId[] }
  | { type: "accuse"; witnessId: WitnessId; evidenceIds: EvidenceId[]; readEvidenceIds?: EvidenceId[] };

export interface ProgressCommand {
  caseId: CaseId;
  actionId: string;
  expectedRevision: SlotRevision;
  action: ProgressAction;
}

export interface EvidenceCard {
  id: EvidenceId;
  title: string;
  text: string;
  unread: boolean;
  presentation?: { cost: 0 | 1; previousLine?: number };
}

export interface Testimony {
  witnessId: WitnessId;
  questionId?: string;
  evidenceId?: EvidenceId;
  /** The prompt's witness-local line. Its answer is on the following line. */
  line: number;
  prompt: string;
  answer: string;
}

export type Verdict = "wrong-culprit" | "insufficient-proof" | "fully-proved";

export interface ActiveView {
  phase: "briefing" | "register";
  attemptId: string;
  caseVersion: string;
  briefing: string;
  turns: number;
  selectedWitnessId: WitnessId | null;
  witnesses: {
    id: WitnessId; name: string; role: string;
    questions: ActiveView["questions"];
    presentations: Record<EvidenceId, EvidenceCard["presentation"]>;
  }[];
  questions: { id: string; prompt: string; cost: 0 | 1 }[];
  evidence: EvidenceCard[];
  transcript: Testimony[];
}

export interface SubmissionReview {
  submission: { witnessId: WitnessId; evidenceIds: EvidenceId[] };
  witnesses: { id: WitnessId; name: string }[];
  evidence: EvidenceCard[];
  transcript: Testimony[];
}

export interface CaseSolution {
  culprit: string;
  proof: string[];
  explanation: string;
}

export interface PlayerView {
  caseId: CaseId;
  revision: SlotRevision;
  state: { phase: "unopened" | "complete" } | ActiveView;
}

export interface ActionOutcome {
  actionId: string;
  attemptId: string;
  revision: SlotRevision;
  turnsCharged: 0 | 1;
  discovered: EvidenceId[];
  verdict?: Verdict;
}

/** An old receipt can reconcile a command while the current view has moved on. */
export interface ProgressResponse {
  outcome: ActionOutcome;
  current: PlayerView;
}
export const errorStatuses = {
  INVALID_INPUT: 400,
  SESSION_EXPIRED: 401,
  RECORD_NOT_FOUND: 404,
  RECEIPT_NOT_FOUND: 404,
  STALE_PROGRESS: 409,
  ACTION_ID_REUSE: 409,
} as const;
export type ProgressError = { code: keyof typeof errorStatuses; message: string };

export function casePath(phase: PlayerView["state"]["phase"]) {
  if (phase === "register") return "/interview";
  if (phase === "briefing") return "/briefing";
  return "/profile";
}
