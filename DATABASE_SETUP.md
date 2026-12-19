> **Start with [START-HERE.md](START-HERE.md)** for setup, provider selection and database checks. Google and GitHub are alternatives.

# Database setup

The CMS uses Prisma with PostgreSQL (Neon is the recommended host). It uses the
CMS's own tables and does not connect to or alter the E-Commerce Analytics
Platform database. Do not point these variables at that project.

## Create and configure Neon

1. Create a Neon project and a dedicated database for this portfolio CMS.
2. In Neon, copy the pooled connection string into `DATABASE_URL` and the
   unpooled/direct connection string into `DIRECT_URL`. Both must include
   `sslmode=require`; do not commit either URL.
3. Copy `.env.example` to `.env.local` and add the two URLs.
4. Generate the initial SQL migration and review it before applying it:

   ```powershell
   npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script --output prisma/migrations/20260607120000_blog_cms/migration.sql
   ```

   The generated migration in this repository is an initial schema for a
   **dedicated, empty CMS database**. It is not safe to apply to an unrelated
   database. Back up any existing CMS database before migration.
5. Validate and generate the ORM client, then apply the migration:

   ```powershell
   npx prisma validate
   npx prisma generate
   npx prisma migrate deploy
   ```

6. Start the app with `npm run dev`. Sign in once through GitHub OAuth to create
   the allowlisted admin record. Then seed optional starter categories:

   ```powershell
   npm run cms:seed-categories
   ```

Use the direct connection (`DIRECT_URL`) for migrations; use the pooled
connection (`DATABASE_URL`) for serverless runtime queries.

## Backups and recovery

Use Neon point-in-time restore or scheduled logical backups for the database.
Restore into a separate database first, validate the restored content, and only
then update the application connection strings. Cloudinary assets need their
own account-level backup/export policy; database backups do not contain image
bytes.
