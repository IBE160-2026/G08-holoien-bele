import { expiredSessionMessage } from "@/shared/session";
import { signInErrors } from "@/shared/sign-in";

export default async function SignIn({ searchParams }: {
  searchParams: Promise<{ error?: string | string[]; reason?: string | string[] }>;
}) {
  const { error, reason } = await searchParams;
  const message = error === "invalid" || error === "limited" || error === "unavailable"
    ? signInErrors[error] : undefined;
  return (
    <article className="statement-sheet">
      <h1>Sign in</h1>
      {reason === "expired" && <p role="status">{expiredSessionMessage}</p>}
      <form method="post" action="/api/account/sign-in" className="account-form">
        {message && <p id="sign-in-error" className="field-error" role="alert">{message}</p>}
        <div>
          <label htmlFor="username">Username</label>
          <input id="username" name="username" type="text" autoComplete="username"
            autoCapitalize="none" spellCheck={false} required
            aria-describedby={message ? "sign-in-error" : undefined} />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required
            aria-describedby={message ? "sign-in-error" : undefined} />
        </div>
        <button className="primary-action" type="submit">Sign in</button>
      </form>
    </article>
  );
}
