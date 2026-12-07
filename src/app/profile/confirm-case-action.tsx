"use client";

import { useId, useRef } from "react";

export function ConfirmCaseAction({ label, title, warning, confirmLabel, disabled = false, onConfirm }: {
  label: string; title: string; warning: string; confirmLabel: string; disabled?: boolean; onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return <>
    <button type="button" className="document-control" disabled={disabled}
      onClick={() => dialog.current?.showModal()}>{label}</button>
    <dialog ref={dialog} className="rules-reader" aria-labelledby={id + "-title"} aria-describedby={id + "-warning"}>
      <h2 id={id + "-title"}>{title}</h2>
      <p id={id + "-warning"}>{warning}</p>
      <button type="button" className="document-control" onClick={() => dialog.current?.close()}>Cancel</button>{" "}
      <button type="button" className="primary-action" disabled={disabled} onClick={() => {
        dialog.current?.close();
        onConfirm();
      }}>{confirmLabel}</button>
    </dialog>
  </>;
}
