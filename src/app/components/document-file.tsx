"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import type { EvidenceCard } from "@/shared/progress";

export interface DocumentReader {
  reveal: (card: EvidenceCard) => void;
}

export const documentTitleId = (id: string) => `document-title-${id}`;

type Comparison = {
  witness: string | undefined;
  turns: number;
  onPresent: (id: string) => void;
  onReview: (line: number) => void;
};

export function DocumentFile({ evidence, title = "Case documents", ref, canOpen = true, onRead, comparison }: {
  evidence: EvidenceCard[]; title?: string; ref?: Ref<DocumentReader>; canOpen?: boolean; onRead?: (card: EvidenceCard) => void;
  comparison?: Comparison;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const expanded = evidence.find(card => card.id === expandedId);

  function expand(card: EvidenceCard) {
    setExpandedId(card.id);
    if (card.unread) onRead?.(card);
  }
  useImperativeHandle(ref, () => ({
    reveal(card) {
      if (!canOpen) return;
      expand(card);
      document.getElementById(documentTitleId(card.id))?.focus();
    },
  }));

  return <section className="document-file" aria-labelledby="documents-title">
    <h2 id="documents-title">{title}</h2>
    {comparison?.witness && <p className="file-hint">Open a document to read it or present it to {comparison.witness}.</p>}
    <ul>{evidence.map(card => {
      const isExpanded = card.id === expandedId;
      const titleId = documentTitleId(card.id);
      const panelId = `document-body-${card.id}`;
      const terms = card.presentation;
      return <li key={card.id} onKeyDown={event => {
        if (event.key === "Escape" && isExpanded) {
          setExpandedId(null);
          document.getElementById(titleId)?.focus();
        }
      }}>
        <button type="button" id={titleId} className="document-title" aria-label={card.title}
          aria-expanded={isExpanded} aria-controls={panelId} disabled={!canOpen}
          aria-describedby={card.unread ? `${titleId}-new` : undefined}
          onClick={() => isExpanded ? setExpandedId(null) : expand(card)}>
          <span>{card.title}{card.unread && <strong className="new-mark" id={`${titleId}-new`}>New</strong>}</span>
        </button>
        <div id={panelId} role="region" aria-label={card.title} className="document-body" hidden={!isExpanded}>
          {isExpanded && <>
            <p>{card.text}</p>
            {comparison?.witness && terms && <div className="reader-actions">
              {terms.previousLine !== undefined && <button type="button" className="document-control" onClick={() => {
                if (terms.previousLine !== undefined) {
                  setExpandedId(null);
                  comparison.onReview(terms.previousLine);
                }
              }}>Read previous response free</button>}
              {terms.cost === 1 && <button type="button" className="primary-action" disabled={!canOpen || comparison.turns === 0}
                onClick={() => confirm.current?.showModal()}>Present to {comparison.witness} · 1 turn</button>}
              {terms.cost === 0 && <div className="used-presentation">
                <button type="button" className="primary-action" aria-disabled="true" aria-describedby={`${titleId}-used`}>Present to {comparison.witness}</button>
                <span id={`${titleId}-used`} role="tooltip">Already presented to {comparison.witness}.</span>
              </div>}
            </div>}
          </>}
        </div>
      </li>;
    })}</ul>
    {comparison?.witness && <dialog ref={confirm} className="rules-reader" aria-labelledby="present-heading">
      <h2 id="present-heading">Present this document?</h2>
      <p>Present {expanded?.title} to {comparison.witness} for 1 turn. You have {comparison.turns} turns remaining.</p>
      <button type="button" className="document-control" onClick={() => confirm.current?.close()}>Cancel</button>{" "}
      <button type="button" className="primary-action" disabled={!canOpen || comparison.turns === 0 || expanded?.presentation?.cost !== 1} onClick={() => {
        if (!expanded) return;
        confirm.current?.close();
        setExpandedId(null);
        comparison.onPresent(expanded.id);
      }}>Confirm presentation · 1 turn</button>
    </dialog>}
  </section>;
}
