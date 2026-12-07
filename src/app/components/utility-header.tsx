"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { EvidenceSound } from "./evidence-sound";
import { CaseRules } from "./case-rules";

export function UtilityHeader() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  return <header className="utility-header">
    <span className="brand">Readback</span>
    {pathname === "/interview" && <>
      <nav aria-label="Case utilities">
        <a href="/profile">Profile</a>
        <EvidenceSound />
        <button type="button" onClick={() => dialog.current?.showModal()}>Rules</button>
      </nav>
      <dialog ref={dialog} className="rules-reader" aria-labelledby="rules-title">
        <h2 id="rules-title">Rules</h2>
        <CaseRules />
        <button type="button" className="document-control" onClick={() => dialog.current?.close()}>Close rules</button>
      </dialog>
    </>}
  </header>;
}
