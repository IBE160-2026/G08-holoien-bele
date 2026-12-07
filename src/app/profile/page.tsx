import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionAccount, sessionCookie } from "@/server/accounts/session";
import { database } from "@/server/db/client";
import { currentView } from "@/server/progress/service";
import { NORTH_QUAY_CASE } from "@/shared/progress";
import { expiredSignInPath } from "@/shared/session";
import { OpenCase } from "./open-case";

export default async function Profile() {
  const account = await sessionAccount((await cookies()).get(sessionCookie)?.value);
  if (!account) redirect(expiredSignInPath);
  const slot = await currentView(database(), account.id, NORTH_QUAY_CASE);
  return (
    <article className="statement-sheet">
      <h1>Profile</h1>
      <p>Signed in as <strong>{account.displayName}</strong>.</p>
      <OpenCase complete={slot.state.phase === "complete"} owner={account.id} revision={slot.revision}
        attemptId={"attemptId" in slot.state ? slot.state.attemptId : null} />
      <form method="post" action="/api/account/sign-out">
        <button className="document-control" type="submit">Sign out</button>
      </form>
    </article>
  );
}
