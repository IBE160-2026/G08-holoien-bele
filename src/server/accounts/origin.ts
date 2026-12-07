import "server-only";

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (process.env.READBACK_LOCAL === "1") {
    return ["http://127.0.0.1:3000", "http://localhost:3000"].includes(origin)
      && new URL(origin).host === request.headers.get("host");
  }
  const publicOrigin = process.env.READBACK_ORIGIN ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);
  return origin.startsWith("https://") && origin === publicOrigin
    && new URL(origin).host === request.headers.get("host");
}
