import type { Testimony } from "@/shared/progress";

export function TranscriptLines({ entry, answerId }: { entry: Testimony; answerId?: string }) {
  return <>
    <p>{!entry.evidenceId && <span>Q. </span>}{entry.prompt}</p>
    <p id={answerId} tabIndex={answerId ? -1 : undefined}><span>A. </span>{entry.answer}</p>
  </>;
}
