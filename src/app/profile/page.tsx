import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionAccount, sessionCookie } from "@/server/accounts/session";

export default async function Profile() {
  const account = await sessionAccount((await cookies()).get(sessionCookie)?.value);
  if (!account) redirect("/");
  return (
    <article className="statement-sheet">
      <h1>Profile</h1>
      <p>Signed in as <strong>{account.displayName}</strong>.</p>
    </article>
  );
}
