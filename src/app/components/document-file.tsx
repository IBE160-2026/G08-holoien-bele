"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import type { EvidenceCard } from "@/shared/progress";

export interface DocumentReader {
  open: (control: HTMLButtonElement, card: EvidenceCard, fallback?: HTMLElement | null) => void;
}

export function DocumentFile({ evidence, title = "Case documents", ref, canOpen = true, onRead }: {
  evidence: EvidenceCard[]; title?: string; ref?: Ref<DocumentReader>; canOpen?: boolean; onRead?: (card: EvidenceCard) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<{ control: HTMLButtonElement; fallback?: HTMLElement | null; x: number; y: number } | null>(null);
  const [document, setDocument] = useState<EvidenceCard | null>(null);

  function open(control: HTMLButtonElement, card: EvidenceCard, fallback?: HTMLElement | null) {
    if (!canOpen) return;
    opener.current = { control, fallback, x: window.scrollX, y: window.scrollY };
    setDocument(card);
    dialog.current?.showModal();
    if (card.unread) onRead?.(card);
  }
  useImperativeHandle(ref, () => ({ open }));

  function close() {
    dialog.current?.close();
    // Restore immediately. A queued close event can run after the next keyboard action.
    const origin = opener.current;
    if (origin) {
      if (origin.control.isConnected && origin.control.getClientRects().length) {
        origin.control.focus({ preventScroll: true });
        window.scrollTo(origin.x, origin.y);
      } else origin.fallback?.focus();
    }
    setDocument(null);
  }

  return <section className="document-file" aria-labelledby="documents-title">
    <h2 id="documents-title">{title}</h2>
    <ul>{evidence.map(card => <li key={card.id}>
      <span>{card.title}{card.unread && <strong className="new-mark">New</strong>}</span>
      <button className="document-control" aria-label={`Open ${card.title}`} aria-disabled={!canOpen} onClick={event => open(event.currentTarget, card)}>Open</button>
    </li>)}</ul>
    <dialog ref={dialog} className="document-reader" aria-labelledby="reader-title" onCancel={event => {
      event.preventDefault();
      close();
    }}>
      <h2 id="reader-title">{document?.title}</h2>
      <p>{document?.text}</p>
      <button className="document-control" onClick={close}>Close document</button>
    </dialog>
  </section>;
}
