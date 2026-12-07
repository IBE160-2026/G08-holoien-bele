"use client";

import { useRef, useState } from "react";
import { requestProgress } from "@/app/components/use-case-command";
import { NORTH_QUAY_CASE } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";

export function Hint({ attemptId, revision, ready }: { attemptId: string; revision: number; ready: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sequence = useRef(0);
  const [message, setMessage] = useState("");
  const [stale, setStale] = useState(false);

  async function requestHint() {
    if (!ready || dialog.current?.open) return;
    const request = ++sequence.current;
    setMessage("Loading hint…");
    setStale(false);
    dialog.current?.showModal();
    try {
      const { response, result } = await requestProgress(`/api/progress/${NORTH_QUAY_CASE}/attempts/${attemptId}/hint`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ expectedRevision: revision }),
      });
      if (request !== sequence.current || !dialog.current?.open) return;
      if (response.status === 401) { window.location.assign(expiredSignInPath); return; }
      if (response.ok) setMessage(result.hint);
      else {
        setStale(response.status === 409 || response.status === 404);
        setMessage(result.message ?? "The hint could not be loaded. Close and try again.");
      }
    } catch {
      if (request === sequence.current) setMessage("The hint could not be loaded. Close and try again.");
    }
  }

  return <>
    <button type="button" className="document-control" disabled={!ready} onClick={() => void requestHint()}>Hint</button>
    <dialog ref={dialog} className="rules-reader" aria-labelledby="hint-title">
      <h2 id="hint-title">Hint</h2>
      <p role="status">{message}</p>
      {stale && <a className="document-control" href="/interview">Refresh case</a>}
      <button type="button" className="document-control" onClick={() => dialog.current?.close()}>Close hint</button>
    </dialog>
  </>;
}
