"use client";

import { useEffect, useRef, useState } from "react";
import { DocumentFile } from "@/app/components/document-file";
import { requestProgress } from "@/app/components/use-case-command";
import { NORTH_QUAY_CASE, type ActiveView, type CaseSolution, type SubmissionReview } from "@/shared/progress";
import { SubmissionPicks, VerdictDialog, type Result } from "./accusation";
import { TranscriptLines } from "./transcript-lines";

export function CompletedInvestigation({ state, result }: { state: ActiveView; result: Result }) {
  const [review, setReview] = useState<SubmissionReview>();
  const [solution, setSolution] = useState<CaseSolution>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const solutionHeading = useRef<HTMLHeadingElement>(null);
  const leaving = useRef(false);
  const endpoint = `/api/progress/${NORTH_QUAY_CASE}/attempts/${state.attemptId}/review`;

  useEffect(() => {
    // Even if another tab starts a new attempt, reloading this result opens Profile.
    window.history.replaceState(window.history.state, "", "/profile");
    let active = true;
    let checking = false;
    const check = async () => {
      if (document.hidden || checking || leaving.current) return;
      checking = true;
      try {
        const { response, result: current } = await requestProgress(`/api/progress/${NORTH_QUAY_CASE}`);
        if (active && (response.status === 401 || (response.ok &&
          (current.state.phase !== "complete" || current.revision !== result.revision)))) window.location.replace("/profile");
      } catch { /* A later focus or poll will check again. */ }
      finally { checking = false; }
    };
    void check();
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 5000);
    return () => {
      active = false;
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [result.revision]);
  useEffect(() => { if (review) heading.current?.focus(); }, [review]);
  useEffect(() => { if (solution) solutionHeading.current?.focus(); }, [solution]);

  async function perform(operation: "open" | "reveal" | "leave") {
    if (leaving.current || (busy && operation !== "leave")) return;
    if (operation === "leave") leaving.current = true;
    setBusy(true);
    setMessage("");
    try {
      const { response, result: payload } = await requestProgress(endpoint, { method: "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ operation, key: result.key }) });
      if (leaving.current || [401, 404, 409].includes(response.status)) { window.location.replace("/profile"); return; }
      if (!response.ok) throw new Error("Unavailable");
      if (operation === "open") setReview(payload.review);
      if (operation === "reveal") setSolution(payload.solution);
    } catch {
      if (leaving.current) window.location.replace("/profile");
      else setMessage("The case file could not be loaded. Please try again.");
    } finally { setBusy(false); }
  }

  if (!review) return <VerdictDialog state={state} result={result} busy={busy} message={message}
    onReview={() => void perform("open")} onLeave={() => void perform("leave")} />;

  return <div className="register-layout submission-review">
    <article className="transcript-sheet">
      <p className="sheet-mast">The North Quay File</p>
      <h1 ref={heading} tabIndex={-1}>Submission review</h1>
      <a className="back-link" href="/profile" onClick={event => { event.preventDefault(); void perform("leave"); }}>Return to Profile</a>
      <h2>Your accusation</h2>
      <SubmissionPicks state={review} submission={review.submission} />
      <section className="testimony" aria-labelledby="history-title">
        <h2 id="history-title">Chronological transcript</h2>
        {review.transcript.length ? <ol className="statement-lines">{review.transcript.map(entry =>
          <li key={`${entry.witnessId}-${entry.line}`}>
            <h3>{review.witnesses.find(person => person.id === entry.witnessId)?.name}</h3>
            <TranscriptLines entry={entry} />
          </li>)}</ol> : <p className="empty-transcript">No testimony recorded.</p>}
      </section>
      {solution ? <section aria-labelledby="solution-title">
        <h2 id="solution-title" ref={solutionHeading} tabIndex={-1}>Case solution</h2>
        <h3>Culprit</h3><p>{solution.culprit}</p>
        <h3>Required proof</h3><ul>{solution.proof.map(title => <li key={title}>{title}</li>)}</ul>
        <h3>Explanation</h3><p>{solution.explanation}</p>
      </section> : <button type="button" className="primary-action" disabled={busy} onClick={() => void perform("reveal")}>Reveal solution</button>}
      <div role="status">{message}</div>
    </article>
    <DocumentFile title="Collected documents" evidence={review.evidence} />
  </div>;
}
