"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { NORTH_QUAY_CASE, casePath, type ActionOutcome, type PlayerView, type ProgressAction, type ProgressCommand, type ProgressResponse } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";

type Status = "loading" | "idle" | "sending" | "checking" | "missing" | "unavailable" | "stale" | "error" | "navigating";

// The body, not just the headers, must arrive before the deadline.
export async function requestProgress(path: string, options: RequestInit = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(path, { ...options, cache: "no-store", signal: controller.signal });
    return { response, result: await response.json() };
  } finally { window.clearTimeout(timeout); }
}

export function useCaseCommand(owner: string, revision: number, onCurrent?: (current: PlayerView, action: ProgressAction, created?: ActionOutcome) => void,
  completion?: { attemptId: string; show: (action: Extract<ProgressAction, { type: "accuse" }>, verdict: NonNullable<ActionOutcome["verdict"]>, key: string, revision: number) => void }) {
  const key = `readback.pending.${owner}.${NORTH_QUAY_CASE}`;
  const pending = useRef<ProgressCommand | null>(null);
  const busy = useRef(false);
  const flow = useRef<{ actionId: string; key: string; attemptId: string } | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");
  const [retryLabel, setRetryLabel] = useState("Retry original action");

  function remember(command: ProgressCommand) {
    pending.current = command;
    setRetryLabel(command.action.type === "open" ? "Retry open case"
      : command.action.type === "restart" ? "Retry restart"
      : command.action.type === "replay" ? "Retry replay"
      : command.action.type === "accuse" ? "Retry accusation"
      : command.action.type === "select-witness" ? "Retry witness selection" : "Retry original action");
  }

  function finish(result: ProgressResponse, created = false) {
    const command = pending.current;
    if (!command || result.outcome.actionId !== command.actionId || result.current.caseId !== NORTH_QUAY_CASE) {
      throw new Error("Unexpected receipt");
    }
    sessionStorage.removeItem(key);
    pending.current = null;
    if (command.action.type === "accuse") {
      if (completion && command.actionId === flow.current?.actionId && result.current.state.phase === "complete"
        && result.current.revision === result.outcome.revision && result.outcome.attemptId === completion.attemptId
        && result.outcome.verdict) {
        completion.show(command.action, result.outcome.verdict, flow.current.key, result.outcome.revision);
        setStatus("idle");
      } else {
        setStatus("navigating");
        window.location.replace("/profile");
      }
      return;
    }
    const destination = casePath(result.current.state.phase);
    if (onCurrent && destination === window.location.pathname) {
      onCurrent(result.current, command.action, created ? result.outcome : undefined);
      setStatus("idle");
    } else {
      setStatus("navigating");
      window.location.assign(destination);
    }
  }

  async function lookup(command: ProgressCommand) {
    setStatus("checking");
    try {
      const { response, result } = await requestProgress(`/api/progress/${command.caseId}/receipts/${command.actionId}`);
      if (response.status === 401) { window.location.assign(expiredSignInPath); return; }
      if (response.ok) finish(result);
      else if (response.status === 404 && result.code === "RECEIPT_NOT_FOUND") setStatus("missing");
      else setStatus("unavailable");
    } catch { setStatus("unavailable"); }
  }

  const restorePending = useEffectEvent(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const command: ProgressCommand = JSON.parse(raw);
        remember(command);
        void lookup(command);
      } else setStatus("idle");
    } catch {
      setMessage("The pending action could not be read from this browser.");
      setStatus("error");
    }
  });
  useEffect(() => {
    const frame = requestAnimationFrame(() => restorePending());
    // A browser history snapshot can predate a committed case change.
    const restored = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    const leave = () => {
      const current = flow.current;
      if (!current) return;
      flow.current = null;
      const path = `/api/progress/${NORTH_QUAY_CASE}/attempts/${current.attemptId}/review`;
      navigator.sendBeacon(path, new Blob([JSON.stringify({ operation: "leave", key: current.key })], { type: "application/json" }));
    };
    window.addEventListener("pageshow", restored);
    window.addEventListener("pagehide", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", restored);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [key]);

  async function send(action?: ProgressAction) {
    if (busy.current || (action ? status !== "idle" : status !== "missing")) return;
    const command = action
      ? { caseId: NORTH_QUAY_CASE, actionId: crypto.randomUUID(), expectedRevision: revision, action }
      : pending.current;
    if (!command) return;
    busy.current = true;
    if (action?.type === "accuse" && completion) {
      flow.current = { actionId: command.actionId, key: crypto.randomUUID(), attemptId: completion.attemptId };
    }
    try {
      sessionStorage.setItem(key, JSON.stringify(command));
    } catch {
      setMessage("This browser could not store the action for recovery. Refresh to try again.");
      setStatus("error");
      busy.current = false;
      return;
    }
    remember(command);
    setMessage(command.action.type === "open" ? "Opening the case…" : "Saving your progress…");
    setStatus("sending");
    try {
      const headers = new Headers({ "Content-Type": "application/json" });
      if (flow.current?.actionId === command.actionId) headers.set("Readback-Review-Key", flow.current.key);
      const { response, result } = await requestProgress("/api/progress", {
        method: "POST", headers, body: JSON.stringify(command),
      });
      if (response.status === 401) { window.location.assign(expiredSignInPath); return; }
      if (response.ok) { finish(result, response.headers.get("Readback-Receipt") === "created"); return; }
      // Only a definitive rejection from Progress resolves an unsuccessful write.
      const rejected = ["STALE_PROGRESS", "INVALID_INPUT", "ACTION_ID_REUSE", "RECORD_NOT_FOUND", "INVALID_ORIGIN"];
      if (!rejected.includes(result.code)) { await lookup(command); return; }
      sessionStorage.removeItem(key);
      pending.current = null;
      setMessage(result.message ?? "The action could not be completed.");
      setStatus(result.code === "STALE_PROGRESS" ? "stale" : "error");
    } catch { await lookup(command); }
    finally { busy.current = false; }
  }

  const notices: Partial<Record<Status, string>> = {
    sending: message, checking: "Checking the action receipt…",
    missing: "No receipt was found. You can retry the original request.",
    unavailable: "The receipt could not be checked. Check again to see whether your action was saved.",
    error: message, stale: message,
  };
  const feedback = <>
    {status === "missing" && <button type="button" className="primary-action" onClick={() => void send()}>{retryLabel}</button>}
    {status === "unavailable" && <button type="button" className="document-control" onClick={() => void lookup(pending.current!)}>Check receipt</button>}
    {(status === "stale" || status === "error") && <a className="primary-action" href="/briefing">Refresh case</a>}
    <div role="status">{notices[status]}</div>
  </>;
  return { ready: status === "idle", status, send, feedback };
}
