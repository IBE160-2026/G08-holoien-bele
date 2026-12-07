import { isIP } from "node:net";

export function loginIp(headers: Headers, local: boolean) {
  if (local) return "127.0.0.1";
  const address = headers.get("x-vercel-forwarded-for");
  if (!address || address.includes("%")) return null;
  switch (isIP(address)) {
    case 4: return address;
    case 6: return new URL(`http://[${address}]`).hostname.slice(1, -1);
    default: return null;
  }
}
