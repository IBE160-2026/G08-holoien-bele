"use client";

import { useRef, useState, type MouseEvent } from "react";
import type { EvidenceCard } from "@/shared/progress";

export function DocumentFile({ evidence, title = "Case documents" }: { evidence: EvidenceCard[]; title?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<{ control: HTMLButtonElement; x: number; y: number } | null>(null);
  const [document, setDocument] = useState<EvidenceCard | null>(null);

  function open(event: MouseEvent<HTMLButtonElement>, card: EvidenceCard) {
    opener.current = { control: event.currentTarget, x: window.scrollX, y: window.scrollY };
    setDocument(card);
    dialog.current?.showModal();
  }

  function restore() {
    const origin = opener.current;
    if (origin) {
      origin.control.focus({ preventScroll: true });
      window.scrollTo(origin.x, origin.y);
    }
    setDocument(null);
  }

  return <section className="document-file" aria-labelledby="documents-title">
    <h2 id="documents-title">{title}</h2>
    <ul>{evidence.map(card => <li key={card.id}>
      <span>{card.title}</span>
      <button className="document-control" aria-label={`Open ${card.title}`} onClick={event => open(event, card)}>Open</button>
    </li>)}</ul>
    <dialog ref={dialog} className="document-reader" aria-labelledby="reader-title" onClose={restore}>
      <h2 id="reader-title">{document?.title}</h2>
      <p>{document?.text}</p>
      <button className="document-control" onClick={() => dialog.current?.close()}>Close document</button>
    </dialog>
  </section>;
}
