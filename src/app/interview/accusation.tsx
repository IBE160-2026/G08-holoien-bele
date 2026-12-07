"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ActiveView, ProgressAction, SubmissionReview, Verdict } from "@/shared/progress";

export type Accusation = Extract<ProgressAction, { type: "accuse" }>;
export type Result = { submission: Accusation; verdict: Verdict; key: string; revision: number };

export function SubmissionPicks({ state, submission }: { state: Pick<SubmissionReview, "witnesses" | "evidence">; submission: SubmissionReview["submission"] }) {
  return <dl className="accusation-picks">
    <dt>Accused</dt><dd>{state.witnesses.find(witness => witness.id === submission.witnessId)?.name}</dd>
    <dt>Submitted documents</dt><dd>{submission.evidenceIds.length
      ? <ul>{submission.evidenceIds.map(id => <li key={id}>{state.evidence.find(card => card.id === id)?.title}</li>)}</ul>
      : "No documents"}</dd>
  </dl>;
}

export function AccusationForm({ state, ready, onConfirm, feedback, onOpenChange }: {
  state: ActiveView; ready: boolean; onConfirm: (submission: Accusation) => void; feedback: ReactNode;
  onOpenChange: (open: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [witnessId, setWitnessId] = useState("");
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [review, setReview] = useState(false);
  const submission = { type: "accuse" as const, witnessId, evidenceIds };
  useEffect(() => { if (dialog.current?.open) heading.current?.focus(); }, [review]);
  return <>
    <button type="button" className="document-control" disabled={!ready} onClick={() => {
      setWitnessId(""); setEvidenceIds([]); setReview(false);
      onOpenChange(true); dialog.current?.showModal();
    }}>Make accusation</button>
    <dialog ref={dialog} className="rules-reader accusation-sheet" aria-labelledby="accusation-title"
      onClose={event => { if (!event.currentTarget.open) onOpenChange(false); }} onCancel={event => { if (!ready) event.preventDefault(); }}>
      <h2 id="accusation-title" ref={heading} tabIndex={-1}>{review ? "Review accusation" : "Make accusation"}</h2>
      {review ? <>
        <SubmissionPicks state={state} submission={submission} />
        <p>Confirming ends this attempt. Your accusation costs no turns.</p>
        <div className="accusation-actions">
          <button type="button" className="primary-action" disabled={!ready} onClick={() => onConfirm(submission)}>Confirm accusation</button>
          <button type="button" className="document-control" disabled={!ready} onClick={() => setReview(false)}>Edit selections</button>
          <button type="button" className="document-control" disabled={!ready} onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
        {feedback}
      </> : <>
        <fieldset><legend>Choose one interviewee</legend>
          {state.witnesses.map(person => <label key={person.id}><input type="radio" name="accused" checked={witnessId === person.id}
            onChange={() => setWitnessId(person.id)} /> {person.name}</label>)}
        </fieldset>
        <fieldset><legend>Choose up to three collected documents</legend>
          {state.evidence.map(card => <label key={card.id}><input type="checkbox" checked={evidenceIds.includes(card.id)}
            disabled={evidenceIds.length === 3 && !evidenceIds.includes(card.id)}
            onChange={event => setEvidenceIds(event.target.checked ? [...evidenceIds, card.id] : evidenceIds.filter(id => id !== card.id))} /> {card.title}</label>)}
        </fieldset>
        <div className="accusation-actions">
          <button type="button" className="primary-action" disabled={!witnessId} onClick={() => setReview(true)}>Review accusation</button>
          <button type="button" className="document-control" onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
      </>}
    </dialog>
  </>;
}

const reasons: Record<Verdict, string> = {
  "wrong-culprit": "The person you accused was not the culprit.",
  "insufficient-proof": "You identified the culprit, but your submitted documents did not prove the accusation.",
  "fully-proved": "You identified the culprit and proved the accusation with the documents you submitted.",
};

export function VerdictDialog({ result, state, onReview, onLeave, busy, message }: {
  result: Result; state: ActiveView; onReview: () => void; onLeave: () => void; busy: boolean; message: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="rules-reader accusation-sheet" aria-labelledby="verdict-title"
    onCancel={event => { event.preventDefault(); onLeave(); }}>
    <h2 id="verdict-title">{result.verdict === "fully-proved" ? "Investigation successful" : "Investigation failed"}</h2>
    <p>{reasons[result.verdict]}</p>
    <SubmissionPicks state={state} submission={result.submission} />
    <div className="accusation-actions">
      <button className="primary-action" disabled={busy} onClick={onReview}>Review submission</button>
      <a className="document-control" href="/profile" onClick={event => { event.preventDefault(); onLeave(); }}>Return to Profile</a>
    </div>
    <div role="status">{message}</div>
  </dialog>;
}
