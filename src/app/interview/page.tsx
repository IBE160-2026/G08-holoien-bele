import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionAccount, sessionCookie } from "@/server/accounts/session";
import { database } from "@/server/db/client";
import { currentView } from "@/server/progress/service";
import { casePath, NORTH_QUAY_CASE } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";
import { InterviewRegister } from "./register";

export default async function Interview() {
  const account = await sessionAccount((await cookies()).get(sessionCookie)?.value);
  if (!account) redirect(expiredSignInPath);
  const { state, revision } = await currentView(database(), account.id, NORTH_QUAY_CASE);
  if (state.phase !== "register") redirect(casePath(state.phase));
  return <InterviewRegister owner={account.id} initialState={state} initialRevision={revision} />;
}
