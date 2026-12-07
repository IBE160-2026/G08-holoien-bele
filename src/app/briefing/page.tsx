import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CaseRules } from "@/app/components/case-rules";
import { EnterRegister } from "./enter-register";
import { sessionAccount, sessionCookie } from "@/server/accounts/session";
import { database } from "@/server/db/client";
import { currentView } from "@/server/progress/service";
import { casePath, NORTH_QUAY_CASE } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";
import { DocumentFile } from "@/app/components/document-file";

export default async function Briefing() {
  const account = await sessionAccount((await cookies()).get(sessionCookie)?.value);
  if (!account) redirect(expiredSignInPath);
  const { revision, state } = await currentView(database(), account.id, NORTH_QUAY_CASE);
  if (state.phase !== "briefing") redirect(casePath(state.phase));
  return <article className="statement-sheet briefing-sheet">
    <a className="back-link" href="/profile">Profile</a>
    <h1>The North Quay File</h1>
    <h2>Case briefing</h2>
    <p>{state.briefing}</p>
    <h2>Rules</h2>
    <CaseRules turns={state.turns} />
    <DocumentFile evidence={state.evidence} />
    <EnterRegister owner={account.id} revision={revision} />
  </article>;
}
