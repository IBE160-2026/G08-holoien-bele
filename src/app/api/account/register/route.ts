import { NextResponse } from "next/server";
import { validateRegistration, usernameTaken } from "@/shared/registration";
import { isSameOrigin } from "@/server/accounts/origin";
import { registerAccount } from "@/server/accounts/register";
import { cookieOptions, sessionCookie } from "@/server/accounts/session";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isSameOrigin(request)) {
    return NextResponse.json({ code: "INVALID_ORIGIN" }, { status: 403, headers });
  }
  const input = await request.json().catch(() => null);
  const fields = validateRegistration(input?.username, input?.password);
  if (Object.keys(fields.errors).length) {
    return NextResponse.json({ code: "INVALID_INPUT", errors: fields.errors }, { status: 400, headers });
  }
  const token = await registerAccount(fields.displayName, fields.usernameKey, fields.normalizedPassword);
  if (!token) {
    return NextResponse.json({ code: "USERNAME_TAKEN", errors: { username: usernameTaken } }, { status: 409, headers });
  }
  const response = NextResponse.json({ registered: true }, { status: 201, headers });
  response.cookies.set(sessionCookie, token, cookieOptions());
  return response;
}
