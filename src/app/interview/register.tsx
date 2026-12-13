"use client";

import { useEffect, useRef, useState } from "react";
import { evidenceSoundEnabled, useEvidenceSound } from "@/app/components/evidence-sound";
import { DocumentFile, type DocumentReader } from "@/app/components/document-file";
import { useCaseCommand } from "@/app/components/use-case-command";
import { AccusationForm, type Result } from "./accusation";
import { CompletedInvestigation } from "./submission-review";
import { TranscriptLines } from "./transcript-lines";
import { Hint } from "./hint";
import type { ActiveView, Testimony } from "@/shared/progress";

function answerId(entry: Testimony) {
  return `answer-${entry.witnessId}-${entry.line + 1}`;
}

export function InterviewRegister({ owner, initialState, initialRevision }: {
  owner: string; initialState: ActiveView; initialRevision: number;
}) {
  const [{ state, revision }, setView] = useState({ state: initialState, revision: initialRevision });
  const [witnessId, setWitnessId] = useState(initialState.selectedWitnessId);
  const [readEvidenceIds, setReadEvidenceIds] = useState<string[]>([]);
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
  const [filing, setFiling] = useState<{ ids: string[]; answerId: string } | null>(null);
  const pendingFocus = useRef<string | null>(null);
  useEffect(() => {
    if (pendingFocus.current) document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  }, [revision]);
  const [accusing, setAccusing] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const command = useCaseCommand(owner, revision, (current, action, created) => {
    if (current.state.phase !== "register") return;
    const exchange = action.type === "ask" || action.type === "confront";
    const latest = exchange && created?.turnsCharged ? current.state.transcript.at(-1) : undefined;
    if (latest) pendingFocus.current = answerId(latest);
    setView({ state: current.state, revision: current.revision });
    setWitnessId(current.state.selectedWitnessId);
    setReadEvidenceIds([]);
    if (action.type === "read-evidence") return;
    if (latest && created?.discovered.length) {
      setFiling({ ids: created.discovered, answerId: answerId(latest) });
      playCue();
    } else setFiling(null);
  }, { attemptId: state.attemptId, show: (submission, verdict, key, revision) => setResult({ submission, verdict, key, revision }) });
  if (result) return <CompletedInvestigation state={state} result={result} />;
  const selected = state.witnesses.find(person => person.id === witnessId);
  const entries = state.transcript.filter(entry => entry.witnessId === witnessId);
  const evidence = state.evidence.map(card => ({ ...card, unread: card.unread && !readEvidenceIds.includes(card.id),
    presentation: selected?.presentations[card.id] }));
  const filed = evidence.filter(card => filing?.ids.includes(card.id));
  return <>
    <audio ref={audio} src="/evidence.wav" preload="auto" onEnded={() => {
      if (queuedCues.current) { queuedCues.current--; playCue(); }
    }} />
    <span className="sr-only" aria-live="polite" aria-atomic="true">{filed.length ? "New evidence filed: " + filed.map(e => e.title).join(", ") : ""}</span>
    <div className="game-bar" role="region" aria-label="Turn budget">
      <strong>{state.turns} turns remaining</strong>
      <AccusationForm state={state} ready={command.ready} onConfirm={submission => void command.send(submission)}
        feedback={command.feedback} onOpenChange={setAccusing} />
      <Hint key={revision} attemptId={state.attemptId} revision={revision} ready={command.ready} />
    </div>
    <div className="register-layout">
      <article className="transcript-sheet" aria-labelledby="register-title">
        <p className="sheet-mast">The North Quay File</p>
        <h1 id="register-title">Interview register</h1>
        <h2 id="witness-title">Interviewees</h2>
        <p>Choose or switch interviewees for free.</p>
        <div className="witness-list" role="group" aria-labelledby="witness-title">
          {state.witnesses.map(person => <button key={person.id} type="button" className="document-control"
            aria-pressed={person.id === witnessId} aria-disabled={!command.ready}
            onClick={() => { if (command.ready && person.id !== witnessId) { setWitnessId(person.id); setFiling(null); } }}>
            {person.name}
          </button>)}
        </div>
        {!accusing && command.feedback}
        <section className="testimony" aria-label="Transcript">
          <h2>{selected?.name ?? "Transcript"}</h2>
          {selected && <p className="witness-role">{selected.role}</p>}
          {entries.length ? <ol className="statement-lines">{entries.map(entry =>
            <li key={entry.line}>
              <TranscriptLines entry={entry} answerId={answerId(entry)} />
              <button className="document-control line-picker" type="button" aria-disabled={!command.ready}
                onClick={event => file.current?.choose(event.currentTarget, entry, document.getElementById(answerId(entry)))}>Choose a document</button>
              {filing?.answerId === answerId(entry) && <aside className="filing-slip" aria-label="Filing slip">
                <strong>New evidence filed</strong>
                {filed.map(card => <button type="button" className="document-control" key={card.id} aria-disabled={!command.ready}
                  onClick={event => file.current?.open(event.currentTarget, card, document.getElementById(answerId(entry)))}>
                  Open {card.title}
                </button>)}
              </aside>}
            </li>)}</ol> : <p className="empty-transcript">{selected ? "No testimony recorded." : "Choose an interviewee to open their transcript."}</p>}
        </section>
        {selected && <section aria-labelledby="questions-title">
          <h2 id="questions-title">Questions</h2>
          <p>{state.turns} turns remaining</p>
          <div className="question-list">{selected.questions.map(question => <button key={question.id} className="document-control" type="button"
            aria-disabled={!command.ready || (question.cost === 1 && state.turns === 0)} onClick={() => {
              if (!command.ready) return;
              if (question.cost === 0) {
                const entry = entries.find(row => row.questionId === question.id);
                if (entry) { setReviewing(entry); review.current?.showModal(); }
              } else if (state.turns) void command.send({ type: "ask", witnessId: selected.id, questionId: question.id, readEvidenceIds });
            }}>{question.prompt}<span>{question.cost ? "1 turn" : "Read again free"}</span></button>)}</div>
        </section>}
        <dialog ref={review} className="rules-reader" aria-labelledby="review-title">
          <h2 id="review-title">Previous testimony</h2>
          {reviewing && <TranscriptLines entry={reviewing} />}
          <button type="button" className="document-control" onClick={() => review.current?.close()}>Close testimony</button>
        </dialog>
      </article>
      <DocumentFile key={witnessId ?? "unselected"} ref={file} title="Evidence file" evidence={evidence} canOpen={command.ready}
        comparison={{ witness: selected?.name, turns: state.turns,
          onPresent: evidenceId => { if (selected) void command.send({ type: "confront", witnessId: selected.id, evidenceId, readEvidenceIds }); },
          onReview: line => {
            const entry = entries.find(row => row.line === line);
            if (entry) document.getElementById(answerId(entry))?.focus();
          },
        }}
        onRead={card => setReadEvidenceIds(ids => ids.includes(card.id) ? ids : [...ids, card.id])} />
    </div>
  </>;
}
