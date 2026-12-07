"use client";

import { useEffect, useRef, useState } from "react";
import { evidenceSoundEnabled, useEvidenceSound } from "@/app/components/evidence-sound";
import { DocumentFile, type DocumentReader } from "@/app/components/document-file";
import { useCaseCommand } from "@/app/components/use-case-command";
import type { ActiveView, Testimony } from "@/shared/progress";

export function InterviewRegister({ owner, initialState, initialRevision }: {
  owner: string; initialState: ActiveView; initialRevision: number;
}) {
  const [{ state, revision }, setView] = useState({ state: initialState, revision: initialRevision });
  const file = useRef<DocumentReader>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const queuedCues = useRef(0);
  const soundEnabled = useEvidenceSound();
  useEffect(() => {
    if (!soundEnabled) {
      queuedCues.current = 0;
      audio.current?.pause();
    }
  }, [soundEnabled]);
  function playCue() {
    const cue = audio.current;
    if (!cue || !evidenceSoundEnabled()) return;
    if (!cue.paused) { queuedCues.current++; return; }
    cue.currentTime = 0;
    void cue.play().catch(() => { queuedCues.current = 0; });
  }
  const review = useRef<HTMLDialogElement>(null);
  const [reviewing, setReviewing] = useState<Testimony | null>(null);
  const [filing, setFiling] = useState<{ ids: string[]; questionId: string } | null>(null);
  const pendingFocus = useRef<string | null>(null);
  useEffect(() => {
    if (pendingFocus.current) document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  }, [revision]);
  const command = useCaseCommand(owner, revision, (current, action, created) => {
    if (current.state.phase !== "register") return;
    if (action.type === "ask" && created?.turnsCharged) pendingFocus.current = "answer-" + action.questionId;
    setView({ state: current.state, revision: current.revision });
    if (action.type === "read-evidence") return;
    if (action.type === "ask" && created?.discovered.length) {
      setFiling({ ids: created.discovered, questionId: action.questionId });
      playCue();
    } else setFiling(null);
  });
  const selected = state.witnesses.find(person => person.id === state.selectedWitnessId);
  const entries = state.transcript.filter(entry => entry.witnessId === state.selectedWitnessId);
  const filed = state.evidence.filter(card => filing?.ids.includes(card.id));
  return <>
    <audio ref={audio} src="/evidence.wav" preload="auto" onEnded={() => {
      if (queuedCues.current) { queuedCues.current--; playCue(); }
    }} />
    <span className="sr-only" aria-live="polite" aria-atomic="true">{filed.length ? "New evidence filed: " + filed.map(e => e.title).join(", ") : ""}</span>
    <div className="game-bar" role="region" aria-label="Turn budget"><strong>{state.turns} turns remaining</strong></div>
    <div className="register-layout">
      <article className="transcript-sheet" aria-labelledby="register-title">
        <p className="sheet-mast">The North Quay File</p>
        <h1 id="register-title">Interview register</h1>
        <h2 id="witness-title">Interviewees</h2>
        <p>Choose or switch interviewees for free.</p>
        <div className="witness-list" role="group" aria-labelledby="witness-title">
          {state.witnesses.map(person => <button key={person.id} type="button" className="document-control"
            aria-pressed={person.id === state.selectedWitnessId} aria-disabled={!command.ready}
            onClick={() => { if (command.ready && person.id !== state.selectedWitnessId) void command.send({ type: "select-witness", witnessId: person.id }); }}>
            {person.name}
          </button>)}
        </div>
        {command.feedback}
        <section className="testimony" aria-label="Transcript">
          <h2>{selected?.name ?? "Transcript"}</h2>
          {selected && <p className="witness-role">{selected.role}</p>}
          {entries.length ? <ol className="statement-lines">{entries.map(entry =>
            <li key={entry.questionId}>
              <p><span>Line {entry.line} · Q.</span> {entry.prompt}</p>
              <p id={`answer-${entry.questionId}`} tabIndex={-1}><span>Line {entry.line + 1} · A.</span> {entry.answer}</p>
              {filing?.questionId === entry.questionId && <aside className="filing-slip" aria-label="Filing slip">
                <strong>New evidence filed</strong>
                {filed.map(card => <button type="button" className="document-control" key={card.id} aria-disabled={!command.ready}
                  onClick={event => file.current?.open(event.currentTarget, card, document.getElementById("answer-" + entry.questionId))}>
                  Open {card.title}
                </button>)}
              </aside>}
            </li>)}</ol> : <p className="empty-transcript">{selected ? "No testimony recorded." : "Choose an interviewee to open their transcript."}</p>}
        </section>
        {selected && <section aria-labelledby="questions-title">
          <h2 id="questions-title">Questions</h2>
          <p>{state.turns} turns remaining</p>
          <div className="question-list">{state.questions.map(question => <button key={question.id} className="document-control" type="button"
            aria-disabled={!command.ready || (question.cost === 1 && state.turns === 0)} onClick={() => {
              if (!command.ready) return;
              if (question.cost === 0) {
                const entry = entries.find(row => row.questionId === question.id);
                if (entry) { setReviewing(entry); review.current?.showModal(); }
              } else if (state.turns) void command.send({ type: "ask", witnessId: selected.id, questionId: question.id });
            }}>{question.prompt}<span>{question.cost ? "1 turn" : "Read again free"}</span></button>)}</div>
        </section>}
        <dialog ref={review} className="rules-reader" aria-labelledby="review-title" onClose={() => setReviewing(null)}>
          <h2 id="review-title">Previous testimony</h2>
          {reviewing && <><h3>{reviewing.prompt}</h3><p>Line {reviewing.line + 1} · {reviewing.answer}</p></>}
          <button type="button" className="document-control" onClick={() => review.current?.close()}>Close testimony</button>
        </dialog>
      </article>
      <DocumentFile ref={file} title="Evidence file" evidence={state.evidence} canOpen={command.ready}
        onRead={card => void command.send({ type: "read-evidence", evidenceId: card.id })} />
    </div>
  </>;
}
