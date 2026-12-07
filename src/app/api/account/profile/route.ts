import type { NextRequest } from "next/server";
import { protectedPost } from "@/server/accounts/protected-post";

export async function POST(request: NextRequest) {
  return protectedPost(request, "/profile", async (_tx, account) => ({ displayName: account.displayName }));
}
