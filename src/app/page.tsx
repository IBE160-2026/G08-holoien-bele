import Link from "next/link";
import { cookies } from "next/headers";
import { sessionAccount, sessionCookie } from "@/server/accounts/session";

export default async function Introduction() {
  const account = await sessionAccount((await cookies()).get(sessionCookie)?.value);
  return (
    <article className="statement-sheet">
      <h1>The North Quay File</h1>
      <p>A logistics company owner is found dead on the eve of a payment review.
        Three people are at the station. Decide whose account holds up.</p>
      {account ? (
        <form method="post" action="/api/account/profile">
          <button className="primary-action" type="submit">Open profile</button>
        </form>
      ) : (
        <nav className="entry-actions" aria-label="Account access">
          <Link className="primary-action" href="/register">Create account</Link>
          <Link className="primary-action" href="/sign-in">Sign in</Link>
        </nav>
      )}
    </article>
  );
}
