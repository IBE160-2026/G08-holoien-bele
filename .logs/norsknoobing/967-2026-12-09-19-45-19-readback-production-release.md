# Readback's first playable production release

## 2026-12-09 kl. 19:45 — NorskNoobing

### Task

Finish [H01](https://github.com/IBE160-2026/G08-holoien-bele/issues/14), release current main and demonstrate hosted sign-in, play and save resumption. Daniel Holøien and Jakob Saleh Bele share project decisions and prompts. Codex drove this release under the NorskNoobing Git account. The [hosting setup log](993-2026-11-09-08-32-00-hosting-setup.md) records the earlier platform work.

### Plan

Verify the Git revision and database target. Apply the committed migrations with separate owner access, deploy the app with a limited runtime login, then exercise the public site as two players in separate browser contexts.

### Result

Vercel promoted deployment `dpl_8ik99o7jBDXqRwuLVzS4HM3uzFwN` from GitHub main at `fc6de11e76f6486fc12e5ee94c216d0b345cff23` using Next.js and Node 24. The [public homepage](https://g08-holoien-bele.vercel.app) and readiness route returned HTTP 200. The old repository Markdown path returned HTTP 404.

All seven Drizzle ledger hashes matched the SQL blobs from that Git revision. The runtime login connected to Supabase's transaction pooler using verified TLS. The case registry was read-only to the runtime role, the role could not create objects in the app schema, and the Supabase API roles had no usage privilege on that schema. The Supabase security advisor returned no findings.

The first hosted readiness probe returned HTTP 503. Node needed Supabase's public CA. Adding it to a Next.js manifest after the Vercel adapter built its functions left the certificate absent at runtime. Copying the official CA into the emitted function bundles restored readiness. The public CA downloaded for this release had SHA-256 `700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7`.

On the public domain, desktop Chrome registered a player, opened the case, interviewed two witnesses, collected evidence and signed out. A second account started at revision zero and opened a distinct attempt. A fresh 360 px mobile browser context signed the first player back in and resumed the identical complete saved projection, including the attempt, revision, selected witness, transcript, evidence and 10 remaining turns. Two confrontations and the final accusation produced the fully proved verdict. The profile offered Replay. Both disposable accounts and their dependent saves and sessions were removed after verification.

### Open items

[PR #52](https://github.com/IBE160-2026/G08-holoien-bele/pull/52) carries the README link, hosting handoff and session log for review. The [human playtests](https://github.com/IBE160-2026/G08-holoien-bele/issues/20) and [joint reflection](https://github.com/IBE160-2026/G08-holoien-bele/issues/21) remain separate.
