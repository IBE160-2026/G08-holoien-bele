"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { NORTH_QUAY_CASE, type ProgressCommand, type ProgressResponse } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";

type Status = "loading" | "idle" | "sending" | "checking" | "missing" | "unavailable" | "opened" | "error" | "stale" | "resuming" | "resume-error";

// Include reading the body in the deadline: headers alone do not establish the outcome.
async function requestProgress(path: string, options: RequestInit = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(path, { ...options, signal: controller.signal });
    const result = await response.json();
    return { response, result };
  } finally { window.clearTimeout(timeout); }
}

export function OpenCase({ owner, revision, attemptId }: {
  owner: string; revision: number; attemptId: string | null;
}) {
  const router = useRouter();
  const key = `readback.pending.${owner}.${NORTH_QUAY_CASE}`;
  const unresolved = useRef<ProgressCommand | null>(null);
  const busy = useRef(false);
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  function finish(result: ProgressResponse) {
    if (result.outcome.actionId !== unresolved.current?.actionId || result.current.caseId !== NORTH_QUAY_CASE) {
      throw new Error("Unexpected receipt");
    }
    sessionStorage.removeItem(key);
    unresolved.current = null;
    setStatus("opened");
    if (result.current.state.phase === "briefing") router.push("/briefing");
    else router.refresh();
  }

  async function lookup(command: ProgressCommand) {
    setStatus("checking");
    try {
      const { response, result } = await requestProgress(`/api/progress/${command.caseId}/receipts/${command.actionId}`, { cache: "no-store" });
      if (response.status === 401) { window.location.assign(expiredSignInPath); return; }
      if (response.ok) finish(result);
      else if (response.status === 404 && result.code === "RECEIPT_NOT_FOUND") setStatus("missing");
      else setStatus("unavailable");
    } catch { setStatus("unavailable"); }
  }

  // Remounting the profile, including after sign-in, can only read a receipt.
  const restorePending = useEffectEvent(() => {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const command: ProgressCommand = JSON.parse(raw);
      unresolved.current = command;
      void lookup(command);
    } else {
      setStatus("idle");
    }
  });
  useEffect(() => {
    const frame = requestAnimationFrame(() => restorePending());
    return () => cancelAnimationFrame(frame);
  }, [key]);

  async function send() {
    if (busy.current || (status !== "idle" && status !== "missing")) return;
    busy.current = true;
    const command = unresolved.current ?? {
      caseId: NORTH_QUAY_CASE, expectedRevision: revision, actionId: crypto.randomUUID(), action: { type: "open" },
    } satisfies ProgressCommand;
    unresolved.current = command;
    setStatus("sending");
    try {
      sessionStorage.setItem(key, JSON.stringify(command));
      const { response, result } = await requestProgress("/api/progress", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(command),
      });
      if (response.status === 401) { window.location.assign(expiredSignInPath); return; }
      if (response.status >= 500) { await lookup(command); return; }
      if (response.ok) { finish(result); return; }
      sessionStorage.removeItem(key);
      unresolved.current = null;
      setMessage(result.message ?? "The case could not be opened.");
      setStatus(result.code === "STALE_PROGRESS" ? "stale" : "error");
    } catch { await lookup(command); }
    finally { busy.current = false; }
  }

  async function resume() {
    if (busy.current || !attemptId || (status !== "idle" && status !== "resume-error")) return;
    busy.current = true;
    setStatus("resuming");
    try {
      const { response } = await requestProgress(`/api/progress/${NORTH_QUAY_CASE}/attempts/${attemptId}/resume`, { method: "POST" });
      if (response.status === 401) { window.location.assign(expiredSignInPath); return; }
      if (response.status === 404) { window.location.reload(); return; }
      if (!response.ok) throw new Error("Resume unavailable");
      router.push("/briefing");
    } catch {
      setStatus("resume-error");
      busy.current = false;
    }
  }

  const notice: Partial<Record<Status, string>> = {
    sending: "Opening the case…", checking: "Checking the action receipt…",
    missing: "No receipt was found. You can retry the original open request.",
    unavailable: "The receipt could not be checked. Check again to find out whether your case opened.",
    resuming: "Loading your saved briefing…", "resume-error": "Your briefing could not be loaded. Select Resume to try again.",
    opened: "Case opened.", error: message, stale: message,
  };
  return <section className="case-entry" aria-labelledby="case-title">
    <h2 id="case-title">The North Quay File</h2>
    {((revision === 0 && status !== "unavailable") || status === "missing") &&
      <button className="primary-action" type="button" disabled={status !== "idle" && status !== "missing"} onClick={send}>
        {status === "missing" ? "Retry open case" : "Open case"}
      </button>}
    {attemptId && (status === "idle" || status === "resuming" || status === "resume-error") &&
      <>
        <p>In progress</p>
        <button className="primary-action" type="button" disabled={status === "resuming"} onClick={resume}>Resume</button>
      </>}
    {status === "stale" && <a className="primary-action" href="/briefing">Refresh case</a>}
    {status === "unavailable" && <button className="document-control" onClick={() => void lookup(unresolved.current!)}>Check receipt</button>}
    <div role="status">{notice[status]}</div>
  </section>;
}
