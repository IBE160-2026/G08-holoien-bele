import type { Testimony } from "@/shared/progress";

export function TranscriptLines({ entry, answerId }: { entry: Testimony; answerId?: string }) {
  return <>
    <p><span>Line {entry.line} · {entry.evidenceId ? "Document" : "Q."}</span> {entry.prompt}</p>
    <p id={answerId} tabIndex={answerId ? -1 : undefined}><span>Line {entry.line + 1} · A.</span> {entry.answer}</p>
  </>;
}
