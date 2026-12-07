"use client";

import { useState } from "react";
import { DocumentFile } from "@/app/components/document-file";
import { useCaseCommand } from "@/app/components/use-case-command";
import type { ActiveView } from "@/shared/progress";

export function InterviewRegister({ owner, initialState, initialRevision }: {
  owner: string; initialState: ActiveView; initialRevision: number;
}) {
  const [{ state, revision }, setView] = useState({ state: initialState, revision: initialRevision });
  const command = useCaseCommand(owner, revision, current => {
    if (current.state.phase === "register") setView({ state: current.state, revision: current.revision });
  });
  const selected = state.witnesses.find(person => person.id === state.selectedWitnessId);
  return <>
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
          <p className="empty-transcript">{selected ? "No testimony recorded." : "Choose an interviewee to open their transcript."}</p>
        </section>
      </article>
      <DocumentFile title="Evidence file" evidence={state.evidence} />
    </div>
  </>;
}
