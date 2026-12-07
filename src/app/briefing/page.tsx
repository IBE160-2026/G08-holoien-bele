import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { sessionAccount, sessionCookie } from "@/server/accounts/session";
import { database } from "@/server/db/client";
import { currentView } from "@/server/progress/service";
import { NORTH_QUAY_CASE } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";
import { DocumentFile } from "@/app/components/document-file";

export default async function Briefing() {
  const account = await sessionAccount((await cookies()).get(sessionCookie)?.value);
  if (!account) redirect(expiredSignInPath);
  const { state } = await currentView(database(), account.id, NORTH_QUAY_CASE);
  if (state.phase !== "briefing") redirect("/profile");
  return <article className="statement-sheet briefing-sheet">
    <Link className="back-link" href="/profile">Profile</Link>
    <h1>The North Quay File</h1>
    <h2>Case briefing</h2>
    <p>{state.briefing}</p>
    <h2>Rules</h2>
    <p>You have {state.turns} shared turns and no countdown. Each new question or confrontation costs one turn, even if it uncovers nothing.
      Switching people, reading documents, rereading testimony and requesting optional hints are free.
      Repeating an unchanged confrontation is free. New documents enter your file automatically.</p>
    <p>To accuse, choose one person and up to three collected items. Full proof requires the correct culprit and all three proof items.
      Confirming your accusation ends the attempt.</p>
    <DocumentFile evidence={state.evidence} />
  </article>;
}
