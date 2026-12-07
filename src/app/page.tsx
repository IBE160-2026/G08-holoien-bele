import Link from "next/link";

export default function Introduction() {
  return (
    <article className="statement-sheet">
      <h1>The North Quay File</h1>
      <p>A logistics company owner is found dead on the eve of a payment review.
        Three people are at the station. Decide whose account holds up.</p>
      <nav className="entry-actions" aria-label="Account access">
        <Link className="primary-action" href="/register">Create account</Link>
        <Link className="primary-action" href="/sign-in">Sign in</Link>
      </nav>
    </article>
  );
}
