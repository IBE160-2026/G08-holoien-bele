export function CaseRules({ turns }: { turns?: number }) {
  return <>
    <p>{turns === undefined ? "All interviewees share one turn budget" : `You have ${turns} shared turns`} and no countdown. Each new question or confrontation costs one turn, even if it uncovers nothing.
      Switching people, reading documents, rereading testimony and requesting optional hints are free.
      You can present each document once to each interviewee and reread their response for free. New documents enter your file automatically.</p>
    <p>To accuse, choose one person and up to three collected items. Full proof requires the correct culprit and all three proof items.
      Confirming your accusation ends the attempt.</p>
  </>;
}
