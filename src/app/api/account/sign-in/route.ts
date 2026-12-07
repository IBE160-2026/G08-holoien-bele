import { NextResponse } from "next/server";
import { cookieOptions, sessionCookie } from "@/server/accounts/session";
import { isSameOrigin } from "@/server/accounts/origin";
import { loginIp } from "@/server/accounts/login-ip";
import { signIn } from "@/server/accounts/sign-in";
import { signInErrors } from "@/shared/sign-in";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isSameOrigin(request)) {
    return NextResponse.json({ code: "INVALID_ORIGIN" }, { status: 403, headers });
  }
  const form = request.headers.get("content-type")?.split(";")[0] === "application/x-www-form-urlencoded";
  function redirectTo(path: string) {
    return new NextResponse(null, { status: 303, headers: { ...headers, Location: path } });
  }
  function fail(error: keyof typeof signInErrors, status: number) {
    if (form) return redirectTo("/sign-in?error=" + error);
    return NextResponse.json({ error, message: signInErrors[error] }, { status, headers });
  }

  const ip = loginIp(request.headers, process.env.READBACK_LOCAL === "1");
  if (!ip) return fail("unavailable", 503);
  const input = form
    ? Object.fromEntries(await request.formData())
    : await request.json().catch(() => null);
  const result = await signIn(ip, input?.username, input?.password);
  if (result.status === "limited") return fail("limited", 429);
  if (result.status === "invalid") return fail("invalid", 401);

  const response = form ? redirectTo("/profile") : NextResponse.json({ signedIn: true }, { headers });
  response.cookies.set(sessionCookie, result.token, cookieOptions());
  return response;
}
