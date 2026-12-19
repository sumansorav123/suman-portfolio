> **Start with [START-HERE.md](START-HERE.md)** for setup, provider selection and database checks. Google and GitHub are alternatives.

# Deployment

## Vercel and Neon

1. Provision a dedicated Neon CMS database and configure `DATABASE_URL` (pooled)
   and `DIRECT_URL` (direct) in Vercel's encrypted environment settings.
2. Configure Auth.js, the admin allowlist, Cloudinary, Resend, `CRON_SECRET`,
   and `NEXT_PUBLIC_SITE_URL` as described in the linked setup guides.
3. Review the initial migration and run `npx prisma migrate deploy` against the
   intended CMS database. Never run reset commands against a database with
   content.
4. Configure the GitHub OAuth callback for the production origin.
5. Deploy through the normal Vercel project workflow. Publishing content uses
   dynamic server-side database reads and does not require a Git commit or
   application redeploy.

The scheduler is defined in `vercel.json` and calls `/api/cron/publish` once per
minute with `Authorization: Bearer $CRON_SECRET`. Vercel injects the configured
secret into Cron requests. Cron frequency depends on the Vercel plan; the
one-minute cadence requires a plan that supports minute-level Cron jobs. If the
plan does not support this cadence, choose a supported schedule and account for
the corresponding publication delay. The endpoint is idempotent and can process
at most 100 due posts per invocation.

## Local checks

```powershell
Copy-Item .env.example .env.local
npm ci
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npm run typecheck
npm run lint
npm run build
npm run dev
```

Do not configure production email credentials in a development environment
unless sending external mail is intended. Subscription confirmation and any
future campaign delivery can send external email. No test posts are published
by the setup commands.

## Operational checks

After deployment, verify `/admin`, `/admin/login`, `/blog`, `/rss.xml`,
`/sitemap.xml`, `/api/cron/publish` (without a secret it must reject the
request), Cloudinary upload, and the OAuth callback. Verify a draft preview is
not indexed and an unpublished post is inaccessible by direct URL. Monitor
Vercel Cron invocations, Neon connection limits, Cloudinary quotas, and Resend
delivery. Do not share production credentials in logs or support requests.
