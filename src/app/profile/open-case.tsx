"use client";

import { useRef, useState } from "react";
import { NORTH_QUAY_CASE, casePath } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";
import { requestProgress, useCaseCommand } from "@/app/components/use-case-command";
import { ConfirmCaseAction } from "./confirm-case-action";

export function OpenCase({ owner, revision, attemptId, complete }: {
  owner: string; revision: number; attemptId: string | null; complete: boolean;
}) {
  const command = useCaseCommand(owner, revision);
  const resuming = useRef(false);
  const [resumeState, setResumeState] = useState<"idle" | "loading" | "failed">("idle");

  async function resume() {
    if (resuming.current || !attemptId || !command.ready) return;
    resuming.current = true;
    setResumeState("loading");
    try {
      const { response, result } = await requestProgress(`/api/progress/${NORTH_QUAY_CASE}/attempts/${attemptId}/resume`, { method: "POST" });
      if (response.status === 401) { window.location.assign(expiredSignInPath); return; }
      if (response.status === 404) { window.location.reload(); return; }
      if (!response.ok) throw new Error("Resume unavailable");
      window.location.assign(casePath(result.current.state.phase));
    } catch {
      setResumeState("failed");
      resuming.current = false;
    }
  }

  return <section className="case-entry" aria-labelledby="case-title">
    <h2 id="case-title">The North Quay File</h2>
    {complete && <>
      <p>Complete</p>
      {command.ready && <ConfirmCaseAction label="Replay" title="Replay this case?" confirmLabel="Confirm replay"
        warning="Replaying replaces your completed save for The North Quay File. You'll return to the briefing with the two starting documents, 12 turns and an empty transcript."
        onConfirm={() => void command.send({ type: "replay" })} />}
    </>}
    {revision === 0 && command.status !== "unavailable" && command.status !== "missing" &&
      <button className="primary-action" type="button" disabled={!command.ready} onClick={() => void command.send({ type: "open" })}>Open case</button>}
    {attemptId && command.ready && <>
      <p>In progress</p>
      <button className="primary-action" type="button" disabled={resumeState === "loading"} onClick={resume}>Resume</button>{" "}
      <ConfirmCaseAction label="Restart" title="Restart this investigation?" confirmLabel="Confirm restart"
        warning="Restarting replaces this investigation. Your testimony and collected evidence will be cleared. You’ll return to the briefing with the starting documents and full turn budget."
        disabled={resumeState === "loading"} onConfirm={() => {
          setResumeState("idle");
          void command.send({ type: "restart" });
        }} />
    </>}
    {resumeState === "idle" ? command.feedback : <div role="status">{resumeState === "loading"
      ? "Loading your saved case…" : "Your case could not be loaded. Select Resume to try again."}</div>}
  </section>;
}
