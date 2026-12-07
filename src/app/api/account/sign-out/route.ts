import type { NextRequest } from "next/server";
import { protectedPost } from "@/server/accounts/protected-post";
import { cookieOptions, sessionCookie } from "@/server/accounts/session";

export async function POST(request: NextRequest) {
  const response = await protectedPost(request, "/", async (tx, _account, tokenDigest) => {
    await tx`DELETE FROM readback.sessions WHERE token_digest = ${tokenDigest}`;
    return { signedOut: true };
  });
  if (response.status !== 403) {
    response.cookies.set(sessionCookie, "", { ...cookieOptions(), maxAge: 0 });
  }
  return response;
}
