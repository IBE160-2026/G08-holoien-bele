"use client";

import { useId, useImperativeHandle, useRef, useState, type Ref } from "react";
import { flushSync } from "react-dom";
import type { EvidenceCard, Testimony } from "@/shared/progress";

export interface DocumentReader {
  open: (control: HTMLButtonElement, card: EvidenceCard, fallback?: HTMLElement | null) => void;
  choose: (control: HTMLButtonElement, entry: Testimony, fallback: HTMLElement | null) => void;
}

type Comparison = {
  witness: string | undefined;
  turns: number;
  onPresent: (id: string) => void;
  onReview: (line: number) => void;
};

function DocumentList({ evidence, canOpen, onOpen }: {
  evidence: EvidenceCard[]; canOpen: boolean; onOpen: (control: HTMLButtonElement, card: EvidenceCard) => void;
}) {
  return <ul>{evidence.map(card => <li key={card.id}>
    <span>{card.title}{card.unread && <strong className="new-mark">New</strong>}</span>
    <button className="document-control" aria-label={`Open ${card.title}`} aria-disabled={!canOpen}
      onClick={event => { if (canOpen) onOpen(event.currentTarget, card); }}>Open</button>
  </li>)}</ul>;
}

export function DocumentFile({ evidence, title = "Case documents", ref, canOpen = true, onRead, comparison }: {
  evidence: EvidenceCard[]; title?: string; ref?: Ref<DocumentReader>; canOpen?: boolean; onRead?: (card: EvidenceCard) => void;
  comparison?: Comparison;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const closeControl = useRef<HTMLButtonElement>(null);
  const opener = useRef<{ control: HTMLButtonElement; fallback?: HTMLElement | null; x: number; y: number } | null>(null);
  const [cardId, setCardId] = useState<string | null>();
  const [quote, setQuote] = useState<Testimony | null>(null);
  const card = evidence.find(item => item.id === cardId);
  const terms = card?.presentation;
  const presentedHintId = useId();

  function openReader(control: HTMLButtonElement, card: EvidenceCard | null, entry: Testimony | null, fallback?: HTMLElement | null) {
    if (!canOpen) return;
    opener.current = { control, fallback, x: window.scrollX, y: window.scrollY };
    flushSync(() => { setCardId(card?.id ?? null); setQuote(entry); });
    const reader = dialog.current;
    if (!reader?.open) {
      if (comparison && window.matchMedia("(min-width: 761px)").matches) reader?.show();
      else reader?.showModal();
    }
    closeControl.current?.focus();
    if (card?.unread) onRead?.(card);
  }
  function open(control: HTMLButtonElement, card: EvidenceCard, fallback?: HTMLElement | null) {
    openReader(control, card, null, fallback);
  }
  useImperativeHandle(ref, () => ({ open, choose: (control, entry, fallback) => openReader(control, null, entry, fallback) }));

  function close() {
    dialog.current?.close();
    // A queued close handler can steal focus from the next keyboard action.
    const origin = opener.current;
    if (origin?.control.isConnected && origin.control.getClientRects().length) {
      origin.control.focus({ preventScroll: true });
      window.scrollTo(origin.x, origin.y);
    } else origin?.fallback?.focus();
    setCardId(undefined);
    setQuote(null);
  }

  function changeDocument(next: EvidenceCard | null) {
    flushSync(() => setCardId(next?.id ?? null));
    closeControl.current?.focus();
    if (next?.unread) onRead?.(next);
  }

  return <section className="document-file" aria-labelledby="documents-title">
    <h2 id="documents-title">{title}</h2>
    <DocumentList evidence={evidence} canOpen={canOpen} onOpen={open} />
    <dialog ref={dialog} className="document-reader" aria-labelledby="reader-title" onCancel={event => {
      event.preventDefault();
      close();
    }} onKeyDown={event => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
    }}>
      <h2 id="reader-title">{card?.title ?? "Choose a document"}</h2>
      {quote && <blockquote><strong>{comparison?.witness}</strong><p>{quote.answer}</p></blockquote>}
      {card && <p>{card.text}</p>}
      <button ref={closeControl} className="document-control" onClick={close}>{card ? "Close document" : "Return to testimony"}</button>
      {cardId === null && <DocumentList evidence={evidence} canOpen={canOpen} onOpen={(_, next) => changeDocument(next)} />}
      {card && comparison && <div className="reader-actions">
        <button type="button" className="document-control" onClick={() => changeDocument(null)}>Change document</button>
        {terms?.previousLine !== undefined && <button type="button" className="document-control" onClick={() => {
          close();
          if (terms.previousLine !== undefined) comparison.onReview(terms.previousLine);
        }}>Read previous response free</button>}
        {terms?.cost === 1 && <button type="button" className="primary-action" disabled={!canOpen || comparison.turns === 0}
          onClick={() => confirm.current?.showModal()}>Present to {comparison.witness} · 1 turn</button>}
        {terms?.cost === 0 && <div className="used-presentation">
          <button type="button" className="primary-action" aria-disabled="true" aria-describedby={presentedHintId}>Present to {comparison.witness}</button>
          <span id={presentedHintId} role="tooltip">Already presented to {comparison.witness}.</span>
        </div>}
      </div>}
    </dialog>
    {comparison && <dialog ref={confirm} className="rules-reader" aria-labelledby="present-heading">
      <h2 id="present-heading">Present this document?</h2>
      <p>Present {card?.title} to {comparison.witness} for 1 turn. You have {comparison.turns} turns remaining.</p>
      <button type="button" className="document-control" onClick={() => confirm.current?.close()}>Cancel</button>{" "}
      <button type="button" className="primary-action" disabled={!canOpen || comparison.turns === 0 || terms?.cost !== 1} onClick={() => {
        if (!card) return;
        confirm.current?.close();
        close();
        comparison.onPresent(card.id);
      }}>Confirm presentation · 1 turn</button>
    </dialog>}
  </section>;
}
