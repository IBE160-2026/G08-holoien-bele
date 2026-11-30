# Hosting setup

Docker Compose with local PostgreSQL is the primary path for development and
teacher evaluation. Its full core flow must work from a clean checkout without
hosted accounts or credentials. This guide records Vercel and Supabase setup for
the hosted application and PR previews. See the [README](../README.md#lokal-utvikling-og-evaluering)
for local delivery and the [team register](team-work.md#task-register) for F01 and I01.

## Setup status

Daniel confirmed ownership of the group's Vercel and Supabase projects on 2026-11-09. H01 covers provider setup; R01/F01 retain framework, schema, migration and application configuration decisions.

| Item | Recorded state |
|---|---|
| Supabase organization | G08 Skarmory (`nmyliugrywszxubbkxsq`), Free plan |
| Supabase project | `g08-skarmory` (`jyscyqgsztgokuveolgt`) |
| Region | Stockholm, `eu-north-1`, explicitly confirmed by Daniel |
| Cost quote | $0/month for project creation; no paid plan or add-on requested |
| Database | PostgreSQL 17.11, restored November 30. Supabase reports `ACTIVE_HEALTHY`. Daniel's saved `DATABASE_URL` passed a local read-only query over TLS. |
| Schema | `public` has no tables; no application migrations run |
| Security advisor | No findings on the empty project; application security remains untested |
| Vercel | Created November 29: `g08-skarmory/g08-holoien-bele`, Hobby; GitHub repo connected, production branch `main`; build hold set after two unintended Git deployments from the setup branch |
| Hosted database secret | `DATABASE_URL` stored in Vercel as a sensitive/Secret variable for Production only; Preview and Development unset |
| GitHub CLI | 2.103.3 installed per-user; signed in as NorskNoobing using Windows keyring; repository WRITE access verified |
| Docker | Engine 29.9.2 and Compose v5.6.1 available; `docker run --rm hello-world` passed outside agent sandbox |
| Daniel's local hosted database connection | Ignored `.env` configured; session-pooler authentication and read-only `SELECT 1` passed from local Docker psql 17.11; client reports TLS 1.3 |
| Jakob's Supabase access | Daniel confirms Jakob accepted the invitation and can see `g08-skarmory` (2026-11-09) |
| Jakob's local hosted database connection | Screenshot of Jakob's Codex test report supplied by Daniel on 2026-11-09: `SELECT 1` passed in a read-only transaction, TLS 1.3 confirmed, `.env` ignored by Git; not rerun by this agent |

[Open the Supabase project](https://supabase.com/dashboard/project/jyscyqgsztgokuveolgt).

## Vercel project and deployment hold

On 2026-11-29 Daniel created a new Vercel account and authorized CLI 68.0.0. Created the empty project through the authenticated API separately from deployment, then connected the existing GitHub repo. No framework was selected (`framework: null`) because current main has no runnable application/build manifest.

- [Project dashboard](https://vercel.com/g08-skarmory/g08-holoien-bele)
- Team: G08 Skarmory, slug `g08-skarmory`, ID `team_E02xJgVtoMouCZ05uXwt97ti`, Hobby plan.
- Project: `g08-holoien-bele`, ID `prj_oz1j98Dr8WhB4hIlKT88AHfqspth`.
- Git link verified: `IBE160-2026/G08-holoien-bele`, production branch `main`.
- The deployment list was empty immediately after setup. Vercel later produced two Git deployments from the setup branch, one Preview and one Production, while `gitProviderOptions.createDeployments` still read `disabled`. The Production alias returned HTTP 200 for a tracked Markdown file.
- Set and verified the project’s Ignored Build Step as `exit 0` to skip subsequent builds. Daniel paused the Vercel project on November 29. Unauthenticated GET requests to `/` and `/.docs/hosting-setup.md` on the Production alias (`g08-holoien-bele.vercel.app`), team alias (`g08-holoien-bele-g08-skarmory.vercel.app`) and original deployment hostname (`g08-holoien-bele-oess80oxg-g08-skarmory.vercel.app`) all returned HTTP 503 with `X-Vercel-Error: DEPLOYMENT_PAUSED`. The Markdown path previously returned HTTP 200.
- Production-only `DATABASE_URL` copied securely from Daniel's ignored `.env` via stdin and stored as a sensitive Vercel Secret. Only key/type/target metadata was read back; no secret value displayed or committed. The saved value is the previously tested session-pooler URI. Review transaction-pooler/driver settings before using it for the actual serverless runtime.
- Local directory linked in ignored `.vercel/project.json`. CLI also generated ignored `.env.local` with a development OIDC token. Redundant CLI-added ignore rules were removed so the existing `.env.example` exception still works. No application dependency or tracked Vercel configuration added.

Before the first application deployment:

1. Check Supabase availability and verify connectivity again if the project has paused since the November 30 restore.
2. Once F01 provides the app, set its actual framework, root directory, build/output settings and required environment variables. Keep database access server-side.
3. Set up separate test data/connection for Preview within the free budget; do not copy the Production secret to every PR by default.
4. Clear the Ignored Build Step and restore automatic Git deployments when ready. Coordinate resuming Production traffic with the first application deployment.
5. Verify the application and a PR preview, then add the observed production URL to README. Project creation and a saved secret are not a working application deployment.

## Supabase inactivity emails and current state

Checked Daniel's inbox on 2026-11-29. Supabase sent an inactivity warning on November 15 and a pause confirmation on November 16 for `g08-skarmory` (`jyscyqgsztgokuveolgt`). The confirmation says the Free project paused after seven inactive days and can be restored through the dashboard. Project metadata on November 29 confirmed `INACTIVE`.

On November 30, the existing project was restored and reached `ACTIVE_HEALTHY`. Psycopg 3.3.3 used Daniel’s existing `DATABASE_URL` from the ignored local `.env`. `SELECT 1` returned `1`, PostgreSQL confirmed the transaction was read-only, and libpq confirmed TLS. The old Vercel Production Markdown path still returned HTTP 503 with `DEPLOYMENT_PAUSED`. See [Supabase’s pausing documentation](https://supabase.com/docs/guides/platform/free-project-pausing) for future inactivity and restoration terms.

The announcement supplies course context; it does not make Supabase a course requirement. The team previously selected Supabase for hosted PostgreSQL and app-owned username/password authentication. Local delivery still uses the agreed Docker Compose stack with plain PostgreSQL.

## Database connection handoff for R01/F01

Use the project's Connect dialog to obtain the actual PostgreSQL connection details. Supabase recommends the transaction pooler for serverless workloads. The selected driver must use compatible pooling/prepared-statement settings and encrypted connections. Choose a migration connection separately according to the migration tool and available network support.

The root [`.env.example`](../.env.example) now provides a blank, server-only `DATABASE_URL` connection handoff. No application consumes this variable yet; F01 must implement environment loading and validation. Do not use `VITE_` or `NEXT_PUBLIC_` prefixes for a database connection string or password. Supabase API keys are not PostgreSQL passwords; this database-only design does not currently require a browser Supabase client or Supabase Auth.

Store credentials in provider environment settings and ignored local environment files. Never commit or paste credentials into this document, README, PR descriptions or session logs. Redeploy after changing Vercel environment variables; existing deployments keep their previous values.

## Shared Supabase access

Daniel owns the G08 Skarmory organization. On 2026-11-09 Daniel confirmed that Jakob created his own account, accepted the invitation and can see `g08-skarmory`. Daniel then supplied a screenshot of Jakob's Codex test report: `SELECT 1` passed in a read-only transaction, SSL was confirmed with TLS 1.3, and `.env` is ignored by Git. The report also states that no data changed and the URI/password were neither displayed nor committed. This is supplied test evidence from Jakob's environment; this agent did not rerun the test on his machine. The Vercel project was subsequently created on November 29; application deployment remains deferred.

GitHub repository membership does not automatically grant Supabase dashboard access. Each developer uses their own Supabase account; no shared account password is needed. The onboarding steps below remain as reference:

1. Jakob creates his own account at [Supabase Dashboard](https://supabase.com/dashboard). He does not need to create another project or organization for this group.
2. Daniel opens [G08 Skarmory team settings](https://supabase.com/dashboard/org/nmyliugrywszxubbkxsq/team), chooses the invitation control, enters Jakob's account email and selects **Developer**. This is the recommended development role; Daniel remains Owner. Developer grants project content access but not project-setting administration. Organization-scoped access covers all current and future projects in this group organization; project-scoped roles require Team/Enterprise plans.
3. The invitee accepts the email invitation within 24 hours and checks project access. Jakob's acceptance and project visibility are confirmed by Daniel as noted above; SQL Editor access was not separately reported. The connected Supabase tool has no member-management operation, so invitations are managed in the dashboard.
4. Each person connects their own Supabase coding-agent integration if wanted. Daniel's ChatGPT connection does not install or authorize one for Jakob.

## Credential workflow

The supplied teacher announcement says to put keys and database addresses under Vercel **Settings > Environment Variables**, keep local values in an ignored `.env` file, and never commit passwords/API keys/database connection strings. It warns that `VITE_` and `NEXT_PUBLIC_` variables are browser-visible. It does not specify a shared password vault or automatic database migration workflow.

Recommended minimal setup for this database-only application:

| Where | Configuration | Who sets it |
|---|---|---|
| Git repository | Blank `.env.example`, setup documentation and future migration files | Both developers through task PRs |
| Each developer machine | Ignored `.env` with a private `DATABASE_URL` | Each developer |
| Vercel Production | Server-only `DATABASE_URL` stored as a Secret for the future application | Daniel as Vercel project owner |
| Future Vercel Preview | Its own test database connection; no production data | Daniel after preview separation is agreed |
| GitHub Actions | Local disposable database for tests; no hosted DB secret currently needed | F01 CI setup |

For local hosted-database testing, copy the template only if `.env` does not exist:

```powershell
if (-not (Test-Path -LiteralPath .env)) {
    Copy-Item -LiteralPath .env.example -Destination .env
}
```

Then edit `.env` privately. Get the actual pooler URI from the project's **Connect** dialog; retain its exact host, username and port, use the database password, and URL-encode any password characters that require it. Require encrypted transport (for URI-based clients, `sslmode=require`); use driver settings compatible with transaction pooling. API keys and Supabase account passwords are not PostgreSQL database passwords. Do not reset an existing database password merely to onboard a teammate; coordinate any necessary rotation because it invalidates clients using the old password. If an existing database password must be handed off, use a private password-manager share rather than GitHub, chat or a committed file. A database runtime role and a migration role can be defined with the actual schema during F01; no role/password changes were made by this preparation.

Dashboard membership and PostgreSQL credentials are separate. Membership does not guarantee the database password can be recovered. No actual connection secret is committed. The initial Supabase connector query verified provider-side access only; a subsequent local PostgreSQL client test also passed as recorded below. Full application connection verification follows when a backend exists and Vercel credentials are configured.

For Daniel's first local client test, an ignored `.env` has been created from the template. In **Connect > Direct**, choose **Session pooler** for a local IPv4-compatible client and copy its URI. Substitute the URL-encoded database password privately and require SSL. The initial project-creation tool did not return a database password. If it was not saved elsewhere, Daniel must set a new one through **Database > Settings > Reset database password** and update `.env` himself. No password reset has been performed by the agent.

The official `postgres:17-alpine` Docker image is cached for a disposable PostgreSQL client test (`psql` 17.11 verified). It is only a client for the hosted database in this check; no local database server or volume was created. Daniel saved the private URI/password in `.env`; the agent added the missing `sslmode=require` option without displaying the secret. Session-pooler authentication and read-only `SELECT 1` passed from this machine, and psql's `\conninfo` reported TLS 1.3. Database-side `pg_stat_ssl` is not the client-to-pooler TLS check; use the client's connection information for this hop. No tables or application data changed, and test containers used `--rm`. This does not establish that the future backend loads `.env` correctly.

Vercel signup, repository linking and the Production `DATABASE_URL` secret are now configured. Pushing code to GitHub does not upload local `.env` values. Keep the current shared hosted database to disposable development/test data until production/preview separation is established. Do not enable paid database branching or provision another project as an implicit part of onboarding.

## Local tool setup

GitHub CLI is installed at `%LOCALAPPDATA%\Programs\GitHub CLI\bin\gh.exe`; its bin directory was added to the user PATH. Open a new terminal if an existing session cannot find `gh`. Windows Package Manager downloads timed out twice; the official release API download verified against GitHub's SHA256 and the MSI signature. The MSI returned error 1603, so installation used the official checksum-verified portable archive instead. `gh auth status` confirms keyring storage and HTTPS; `gh repo view` confirms WRITE access to this repository. The existing Git credential helper was preserved.

Docker's `desktop-linux` context responds outside the restricted agent sandbox. The earlier named-pipe permission error occurred within that sandbox; no Docker group memberships, service settings or pipe permissions were changed. Docker's official `hello-world` image pulled and ran successfully with `--rm`; the image remains cached. This verifies basic engine operation, not the future application Compose stack.

## Shared agent skills

Official [Supabase agent skills](https://github.com/supabase/agent-skills) are vendored at revision `c9be0e931b7930f7d02126d04774d904c381e7d7` under `.agents/skills/supabase/` and `.agents/skills/supabase-postgres-best-practices/`, including references and MIT license notices. `.claude/skills/` has entry points that load those canonical copies. The Codex skill-installer helper installed the pinned repository-local source; no global installation or application package dependency was added.

After pulling this setup branch (or main after its PR merges), Daniel and Jakob can use the same guidance in Codex and Claude Code. Newly installed skills become available on the next turn; reopen the project/session if a client still shows its old catalog. These are instructions for coding agents; each person still needs their own Supabase account and any desired MCP/plugin authorization. They do not connect the application or distribute database secrets. Update the pinned skills deliberately in a task PR and keep the Claude entry points aligned; avoid a blanket skills update that also changes the existing BMAD setup.

## Remaining verification

- Recheck Supabase availability and database connectivity before the first application deployment.
- Configure the actual app and re-enable automatic Git deployments only when ready.
- R01/F01 app framework, server-only environment contract, migration process and preview data separation.
- Runtime connection from the deployed application, account isolation and persisted progress.
- Production URL in README and working per-PR preview.
- Actual local/Vercel backend connection test; the independent local PostgreSQL client connection is verified.

## References

- [Vercel Git deployments](https://vercel.com/docs/git)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Supabase PostgreSQL connections](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [Supabase environment management](https://supabase.com/docs/guides/deployment/managing-environments)
- [Supabase organization roles and invitations](https://supabase.com/docs/guides/platform/access-control)
