import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionAccount, sessionCookie } from "@/server/accounts/session";
import { expiredSignInPath } from "@/shared/session";

export default async function Profile() {
  const account = await sessionAccount((await cookies()).get(sessionCookie)?.value);
  if (!account) redirect(expiredSignInPath);
  return (
    <article className="statement-sheet">
      <h1>Profile</h1>
      <p>Signed in as <strong>{account.displayName}</strong>.</p>
      <form method="post" action="/api/account/sign-out">
        <button className="primary-action" type="submit">Sign out</button>
      </form>
    </article>
  );
}
