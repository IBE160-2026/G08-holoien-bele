"use client";

import { useRef, useState, type FormEvent } from "react";
import { passwordHelp, usernameHelp, validateRegistration, type FieldErrors } from "@/shared/registration";

export default function Register() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const username = data.get("username");
    const password = data.get("password");
    function showErrors(next: FieldErrors) {
      setErrors(next);
      const field = form.elements.namedItem(next.username ? "username" : "password");
      if (field instanceof HTMLInputElement) field.focus();
    }
    setMessage("");
    const validated = validateRegistration(username, password);
    if (Object.keys(validated.errors).length) {
      showErrors(validated.errors);
      return;
    }
    setErrors({});
    submitting.current = true;
    setPending(true);
    try {
      const response = await fetch("/api/account/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (response.ok) {
        window.location.replace("/profile");
        return;
      }
      const result = await response.json();
      if (result.errors) showErrors(result.errors);
      else setMessage("Could not create your account. Please try again.");
    } catch {
      setMessage("Could not confirm registration. Check your connection and try again.");
    }
    submitting.current = false;
    setPending(false);
  }

  return (
    <article className="statement-sheet">
      <h1>Create account</h1>
      <form method="post" action="/api/account/register" className="account-form" onSubmit={submit} noValidate aria-busy={pending}>
        <div>
          <label htmlFor="username">Username</label>
          <input id="username" name="username" type="text" autoComplete="username"
            autoCapitalize="none" spellCheck={false} required
            aria-describedby={errors.username ? "username-help username-error" : "username-help"}
            aria-invalid={Boolean(errors.username)} />
          <p id="username-help">{usernameHelp}</p>
          {errors.username && <p className="field-error" id="username-error" role="alert">{errors.username}</p>}
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required
            aria-describedby={errors.password ? "password-help password-error" : "password-help"}
            aria-invalid={Boolean(errors.password)} />
          <p id="password-help">{passwordHelp}</p>
          {errors.password && <p className="field-error" id="password-error" role="alert">{errors.password}</p>}
        </div>
        <button className="primary-action" type="submit" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
        {message && <p role="alert">{message}</p>}
      </form>
    </article>
  );
}
