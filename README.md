> **Start with [START-HERE.md](START-HERE.md)** for setup, provider selection and database checks. Google and GitHub are alternatives.

# Suman Sorav — Portfolio

A recruiter-focused personal portfolio for an M.Sc. Computer Science student pursuing data engineering and data analytics. The site combines project case studies, a live public GitHub dashboard, an MDX journal, a printable resume page, and a validated contact form.

## Features

- Responsive App Router pages for Home, About, Projects, case studies, Skills, Blog, Resume, Contact, Uses, and Now.
- Dark, light, and system themes; mobile navigation; global `Ctrl/Cmd + K` search.
- Data-engineering pipeline visualization with selectable layers and explicit input/output/validation notes.
- Searchable project explorer with category/technology filters, sort order, grid/list view, and URL-based filters.
- A private OAuth blog studio with server-authorized article editing, autosaved drafts, published revisions, scheduled publishing, media-library selection, categories/tags, moderated comments, newsletter opt-in, and privacy-conscious analytics.
- GitHub profile, repository, language, star, and public-activity data fetched server-side and cached; no token is exposed.
- Hybrid public blog rendering for existing MDX sources and published CMS articles, Shiki code highlighting, copy-code controls, table of contents, bookmarks, RSS, sitemap, and article metadata.
- Contact form with React Hook Form and Zod validation, honeypot, bounded payload size, process-local rate limiting, and optional Resend delivery.
- A mailto fallback when email delivery is not configured; it never reports a successful send unless Resend accepts the message.
- Print-friendly resume summary, custom error states, sitemap, robots rules, JSON-LD, and security headers.

## Project selection

The featured set is intentionally limited to projects with meaningful public implementation evidence:

1. **E-Commerce Analytics Platform** — strongest match for the data engineering focus; the repo includes Python Bronze/Silver ingestion, Gold SQL models, data-quality work, six analytics queries, and a Power BI `.pbix` file. Its README still describes the project as in development. Some SQL generations use inconsistent column names, so reconcile the active schema/query sequence before claiming fully reproducible outputs.
2. **UpWatch** — a multi-user React/Vite and Express/Mongoose uptime monitor; its repository includes backend tests and screenshots.
3. **SignBridge** — the newer React/Vite + FastAPI inclusive-classroom prototype; test and feature documentation clearly distinguishes automated evidence from unverified physical media, translation providers, TURN, and ISL review. The earlier browser-only repository is linked from the case study.

Repositories that were README-only, tutorial/basic exercises, duplicates, or not aligned with the selected portfolio focus were not featured. LinkedIn profile access was blocked by the site during inspection. No resume file was available in the workspace.

## Technology

- Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS 4, Prisma, PostgreSQL/Neon, Auth.js
- React Hook Form, Zod, Motion for React, Lucide React
- Tiptap, `next-mdx-remote`, `gray-matter`, Shiki, Recharts
- Cloudinary signed uploads and Resend server SDK (optional; external accounts/credentials required)
- npm lockfile for reproducible installs

The layout and interaction components use a small custom design system rather than adding a UI framework dependency for each primitive.

## Architecture

```text
src/
  app/                 App Router pages, API routes, metadata, feeds and error pages
  components/          Site shell, portfolio sections, forms, project and blog UI
  config/              Personal profile and navigation
  data/                Featured projects and skill taxonomy
  lib/                 GitHub API, MDX loader, form schema, bookmarks
content/blog/
  drafts/              Unpublished MDX articles
public/
  images/              Place static site imagery here
  projects/            Place approved project previews here
  resume/              Place a verified resume PDF here when available
```

Server components render the content-first pages. Client components are limited to interactions that need browser state. GitHub requests run only on the server and use public unauthenticated REST endpoints with Next.js revalidation.

## Prerequisites

- Node.js 20.9 or later (the project was created and built with Node 24)
- npm

## Local development

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. CMS functionality requires a configured database and OAuth app. Media upload requires Cloudinary; newsletter confirmation and contact email require Resend. If you do not need contact email delivery, leave the Resend settings empty; the contact form will offer a prefilled email-app fallback.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical origin used for metadata, JSON-LD, sitemap, robots, and RSS. Set it to the deployed HTTPS origin with no trailing slash. |
| `DATABASE_URL`, `DIRECT_URL` | CMS | Dedicated PostgreSQL/Neon pooled runtime URL and direct migration URL. |
| `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | CMS | Auth.js session secret and GitHub OAuth app credentials. |
| `ADMIN_EMAIL` | CMS | Allowlisted verified GitHub email; `.env.example` uses the requested administrator email. |
| `ADMIN_GITHUB_ID` | Recommended | Optional immutable numeric GitHub account ID. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Media | Signed image storage. The API secret is server-only. |
| `RESEND_API_KEY` | For form delivery | Server-only Resend API key. Never prefix this with `NEXT_PUBLIC_`. |
| `RESEND_FROM_EMAIL` | For form delivery | A sender address/domain verified in Resend, e.g. `Suman Sorav <contact@your-domain.example>`. |
| `CRON_SECRET` | Scheduling | Secret used by authenticated scheduled-publication requests. |
| `ANALYTICS_SALT` | Optional | Dedicated HMAC salt for anonymous browser analytics IDs; otherwise `AUTH_SECRET` is used. |

### Resend setup

1. Create a Resend account and verify a sender domain/address.
2. Create an API key in the Resend dashboard.
3. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in `.env.local` for development and in the deployment platform's server environment settings.
4. Submit a test message and verify delivery and Reply-To behavior. The recipient is configured as `souravsuman566@gmail.com`.

The form uses the visitor's address as `Reply-To`. No email address is treated as verified by the form. When either Resend setting is absent, the API returns a configuration response and the UI presents a `mailto:` link; it does not pretend an email was sent.

The built-in rate limiter is process-local and therefore best-effort on serverless deployments with multiple instances. For higher-volume production use, replace it with a shared store (for example a managed Redis-compatible limiter) and monitor provider quotas.

## GitHub data

The dashboard requests `/users/sumansorav123`, the public repository list, and public events from `api.github.com`, with one-hour profile/repository caching and shorter event caching. It gracefully falls back to public profile values captured during setup if GitHub is rate-limited or unavailable. Language counts represent repository primary-language counts, not source-line totals.

GitHub's contribution calendar is not rendered because the public REST responses used here do not provide a complete calendar without authorized GraphQL access. No token is required or embedded in this project. LinkedIn data was not scraped because LinkedIn blocked automated access.

## Updating portfolio information

- **Name, links, location, availability, canonical origin:** `src/config/site.ts`
- **Featured projects, metrics, technologies, architectures, and order:** `src/data/projects.ts`
- **Skills and learning topics:** `src/data/skills.ts`
- **Resume:** add a reviewed PDF under `public/resume/` and update `src/app/resume/page.tsx` to expose that exact file. The current workspace did not contain a resume PDF, so the page provides a truthful print-to-PDF summary and no fabricated download.
- **Project screenshots:** add verified images under `public/projects/` and link them from the relevant case study. The UpWatch case study uses its actual repository screenshots; no E-Commerce dashboard screenshot was found, so no mock preview is shown.

## Blog CMS

1. Follow [DATABASE_SETUP.md](./DATABASE_SETUP.md),
   [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md), and (if needed)
   [MEDIA_SETUP.md](./MEDIA_SETUP.md).
2. Visit `/admin` and sign in with the allowlisted GitHub account.
3. Create and preview articles in the private dashboard. Publishing updates
   database-backed public pages without a site rebuild or redeploy.
4. See [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) for article workflows, scheduling,
   moderation, media, and safe MDX import.

Existing MDX files remain untouched and the public renderer continues to support
published file-based content. The importer defaults to a dry run and never
executes MDX:

```powershell
npm run cms:import-mdx
# After reviewing the output and backing up the database:
npm run cms:import-mdx -- --apply
```

For production scheduling and hosting constraints, see [DEPLOYMENT.md](./DEPLOYMENT.md). Do not point the CMS at the separate E-Commerce Analytics Platform database.

## Commands and validation

```powershell
npm run dev
npm run lint
npm run typecheck
npm run build
npm run start
```

There is no standalone unit-test runner configured for this portfolio yet. Validate changes with lint, TypeScript, production build, and the focused browser/API checks appropriate to the change.

## Production and Vercel

1. Push the project to a repository only when you choose to do so.
2. Import it into Vercel as a Next.js project; the default build command is `npm run build`.
3. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS domain in the Vercel project settings.
4. Add Resend variables only if enabling contact delivery.
5. Deploy and verify `/`, `/projects`, `/blog`, `/contact`, `/rss.xml`, `/sitemap.xml`, and `/robots.txt`.
6. Submit a contact form test and check the receiving inbox before announcing that email delivery is active.

No public deployment or GitHub push has been performed.

For CMS-specific production configuration and scheduled publishing, see
[DEPLOYMENT.md](./DEPLOYMENT.md).

## Privacy and security notes

- `.env*` is ignored, with only `.env.example` explicitly allowed.
- Contact input is validated in the browser and on the server; email HTML values are escaped.
- Contact submissions are not written to a database or logged with their contents.
- Public external links use `rel="noreferrer"`.
- The website does not request residential address or phone details.
- A public portfolio repository inspection also surfaced a tracked `backend/.env` path in the separate `DevOps-Copilot-` repository. Its contents were not opened or copied. Check whether it contains credentials; rotate any exposed credentials and remove them from repository history if needed.
