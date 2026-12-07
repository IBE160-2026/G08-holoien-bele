import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { expiredSessionMessage, expiredSignInPath } from "@/shared/session";
import { isSameOrigin } from "./origin";
import { runSessionAction, sessionCookie, type SessionAction } from "./session";

export async function protectedPost(request: NextRequest, successPath: string, action: SessionAction) {
  const headers = { "Cache-Control": "no-store" };
  if (!isSameOrigin(request)) {
    return NextResponse.json({ code: "INVALID_ORIGIN" }, { status: 403, headers });
  }

  const result = await runSessionAction(request.cookies.get(sessionCookie)?.value, action);
  const form = request.headers.get("content-type")?.split(";")[0] === "application/x-www-form-urlencoded";
  if (form) {
    return new NextResponse(null, {
      status: 303, headers: { ...headers, Location: result ? successPath : expiredSignInPath },
    });
  }
  if (!result) {
    return NextResponse.json({ code: "SESSION_EXPIRED", message: expiredSessionMessage }, { status: 401, headers });
  }
  return NextResponse.json(result, { headers });
}
