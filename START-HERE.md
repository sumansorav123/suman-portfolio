**Quick start** — From this folder run `node scripts/prepare-env.mjs`, `npm ci` and `npm run dev`. Development and build commands automatically generate Prisma Client. Stop any previous dev server before restarting.

# Suman Sorav · Portfolio CMS setup and local test report

The uploaded app uses Next.js 16.5.3, Prisma 6.19.3 and GitHub or Google OAuth. Start with Neon and one provider. Media, email and scheduling are separate. No credentials were supplied or stored. No remote database was accessed or created.

## 1 · Prepare Windows PowerShell

Use Node 24 and npm. Save the supplied .env.example in the project root. If your browser renames it, restore the exact name. Use a fresh terminal without inherited database settings.

~~~powershell
Set-Location 'D:\suman sorav\portfolio'
node scripts/prepare-env.mjs
# In Git repositories only: git check-ignore .env
npm ci
code .env
~~~

Keep .env private. The supplied .gitignore excludes it. If the folder is outside Git, check the ignore rule again before committing anything. Avoid duplicate variables in .env.local or the shell. Next.js, Prisma and standalone Node scripts must see the same database.

## 2 · Separate Neon PostgreSQL project

1. Open https://console.neon.tech and create a **new project** called portfolio-cms. Do not open or reuse your analytics project. Choose a region near your app.
2. In the new project create a database named portfolio_cms, with a role owned by this project. Choose the intended branch, role and database in Connect.
3. Turn pooling on. Copy the complete URI into DATABASE_URL in .env. The host should contain -pooler. Keep the provided SSL parameters.
4. Turn pooling off for the same project, branch, database and role. Copy the direct URI into DIRECT_URL. Check that both paths end in /portfolio_cms before the query string. Never paste credentials into chat.
5. Compare both hosts against the new Neon console, then run the guard below. It checks names and host agreement but cannot prove project ownership. Stop if anything differs.

~~~powershell
node scripts/check-target.mjs
if ($LASTEXITCODE -ne 0) { throw 'Stop and check database settings' }
npx prisma validate
npx prisma generate
npx prisma migrate deploy
if ($LASTEXITCODE -ne 0) { throw 'Stop and review migration failure' }
npx prisma migrate status
node --env-file=.env scripts/seed-categories.mjs
~~~

Run each command only after the preceding one succeeds. The archive includes 20260607120000_blog_cms. Deploy that migration once. Do not reset, use db push or create another initial migration. For production use another isolated CMS branch with its own variables. The migration was tested only on temporary local PostgreSQL.

## 3 · Secrets and origin

Set NEXT_PUBLIC_SITE_URL=http://localhost:3000 without a trailing slash. Use localhost consistently during OAuth. In production set your real HTTPS origin before building. AUTH_URL is an optional Auth.js origin override. NODE_ENV is supplied by Next.js.

The setup script already generates these for a fresh .env. Only for manual setup, generate a different random value for AUTH_SECRET, CRON_SECRET and ANALYTICS_SALT. Run the following PowerShell block once per variable, paste into its blank .env entry and clear the clipboard. Avoid synced clipboard history.

~~~powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
Set-Clipboard -Value ([Convert]::ToBase64String($bytes))
# Paste into .env, save, then clear
Set-Clipboard -Value ' '
~~~

AUTH_SECRET supports login and rate limiting. ANALYTICS_SALT falls back to AUTH_SECRET. CRON_SECRET protects /api/cron/publish using a Bearer token. vercel.json requests every minute. Check hosting plan support before relying on scheduled posts. Local dev does not run a scheduler automatically.

## 4 · GitHub login used by this build

1. Visit https://github.com/settings/developers and create a new OAuth App. Set homepage http://localhost:3000 and callback http://localhost:3000/api/auth/callback/github.
2. Copy the OAuth client ID into AUTH_GITHUB_ID and the generated client secret into AUTH_GITHUB_SECRET.
3. Set ADMIN_EMAIL to your GitHub account’s verified primary email. Confirm it matches your intended administrator. For ADMIN_GITHUB_ID use the numeric account ID from the following command, never the OAuth client ID.

~~~powershell
(Invoke-RestMethod 'https://api.github.com/users/sumansorav123').id
~~~

Either allowlist match grants access. For ID-only login leave ADMIN_EMAIL blank, but the MDX importer requires ADMIN_EMAIL matching an existing User. For import configure both for the same person. Check sign-in first. If email-only sign-in loops, inspect the stored User.emailVerified field and account mapping, or use the verified numeric ID. Do not disable authorization.

4. Run npm run dev. Open http://localhost:3000/admin/login and choose Continue with GitHub. Expect /admin/dashboard. Verify logout and sign in again. Create a separate production OAuth app with the production origin and same callback path.

## 5 · Google OAuth as an alternative to GitHub

1. In https://console.cloud.google.com create or select a dedicated portfolio project. Open Google Auth Platform. Configure Branding, Audience and contact email. Add your account as a test user for external testing.
2. Under Clients create a Web application. Register http://localhost:3000/api/auth/callback/google and the equivalent production HTTPS URI for production. Use basic identity, email and profile scopes.
3. Set AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET. Set ADMIN_EMAIL to your exact verified Google email. Restart the server and open /admin/login. The Google button needs all three values.
4. Choose one provider for each email. Existing same-email accounts are not automatically linked. Use your original provider if sign-in is refused. Both OAuth callbacks and the session guard must succeed. Real Google and GitHub authorization remain untested.

## 6 · Cloudinary

1. Create a product environment at https://console.cloudinary.com. Copy its cloud name to CLOUDINARY_CLOUD_NAME.
2. In Settings → API Keys create a dedicated key. Set CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server. No unsigned preset is needed.
3. Restart and open /admin/media. Upload a small WebP, PNG, JPEG or AVIF with alt text. The client limit is 8 MiB. Verify the portfolio-blog folder, media record, article insertion and reloaded preview. The signing endpoint is /api/admin/media/signature. This flow has not been tested with a live account.

## 7 · Resend

1. At https://resend.com/domains add a domain you control. Publish the DNS records Resend supplies for SPF and DKIM. Wait for verification.
2. At https://resend.com/api-keys create a sending key scoped to that domain. Set RESEND_API_KEY. Set RESEND_FROM_EMAIL to an address on the verified domain, such as portfolio@your-domain.example with your actual domain substituted.
3. The contact recipient is site.email in src/config/site.ts. Check it before sending. There is no EMAIL_FROM or CONTACT_EMAIL variable in this build.
4. Restart. When ready to send a real test, use your own contact details and verify provider events and inbox delivery. Test subscriber confirmation and unsubscribe separately. Newsletter dispatch is gated by production mode. Do not use a live subscriber list for testing.

## 8 · Publish your first post

1. Sign in and select Create Article at /admin/blog/new. Try “How I validated nine Olist datasets with Python”. Use a unique lowercase slug such as validating-olist-data.
2. Add a short description and body. Include one actual check, its result and what you did with exceptions. Pick Data Quality and add Python, Pandas. Cover images are optional.
3. Save the draft, reopen it and preview. Check that a private browsing window cannot read the draft. Confirm title, description and body before publishing.
4. Choose Publish when ready. Check /blog/validating-olist-data, /blog and the homepage while signed out. For edits choose Publish changes. For scheduling use the editor’s India time and verify the scheduler runs.

Optional existing drafts after login and database verification

~~~powershell
node --env-file=.env scripts/import-mdx-blog.mjs
# Only after reviewing the report and checking the CMS target
node --env-file=.env scripts/import-mdx-blog.mjs --apply
~~~


## 9 · Test report and release checklist

- npm ci, production build, Prisma generation and local schema validation passed. The final source lint check covers src, scripts and auth.ts. The old archive's .github/modernize tooling with four unused-variable warnings is excluded.
- A disposable PostgreSQL cluster on loopback applied the migration and seeded 11 categories. All seven supplied MDX files imported as drafts. A test session with a synthetic account exercised dashboard, media page, analytics page, settings, article management and the editor. Publishing via the editor made a post visible to a signed-out reader. A second run found no pending migration and published another local draft. These records are not shipped or published online.
- With dummy provider settings Auth.js advertised GitHub and Google. No OAuth exchange, actual account linking, or live provider access was tested. Use one provider per admin email.
- Production Chromium checks with reduced motion covered 13 public and login pages at 320, 375, 390, 425, 768, 1024, 1280, 1440 and 1920 pixels. No document width overflow in 117 checks after wrapping long resume links. Search, theme and mobile menu controls responded. Use the resume print button to save a PDF of the web summary. No separate original PDF was supplied.
- Missing projects, draft article URLs and missing category and tag pages returned 404 in the sample checks. Signed-out access to 14 admin routes and two private endpoints redirected to login. Unauthenticated cron returned 401. Invalid contact input returned 400 and unconfigured delivery returned 503.
- No claim of full cross-browser coverage. Still verify live Neon, real sign-in, Cloudinary uploads, contact delivery, subscriber emails, scheduled jobs, production hosting and the original GitHub feed. Test moderation, revision recovery and scheduled publication before relying on them. Do not send test newsletters to subscribers.
- For deployment see DEPLOYMENT.md. Review the cron schedule against your hosting plan. Set the production origin, callback URLs and all selected secrets in the hosting dashboard before building. Never upload .env or reuse your analytics database.
