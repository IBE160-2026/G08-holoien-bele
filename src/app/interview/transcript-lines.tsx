import type { Testimony } from "@/shared/progress";

export function TranscriptLines({ entry, answerId }: { entry: Testimony; answerId?: string }) {
  const prompt = entry.evidenceId ? entry.prompt.replace(/^Presented: /, "") : entry.prompt;
  return <>
    <p><span>{entry.evidenceId ? "Presented:" : "Q."}</span>{" "}{prompt}</p>
    <p id={answerId} tabIndex={answerId ? -1 : undefined}><span>A. </span>{entry.answer}</p>
  </>;
}
