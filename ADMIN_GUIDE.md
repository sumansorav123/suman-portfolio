> **Start with [START-HERE.md](START-HERE.md)** for setup, provider selection and database checks. Google and GitHub are alternatives.

# Blog CMS administrator guide

## Sign in

Open `/admin` (or `/admin/login`) and continue with the allowlisted GitHub
account. The admin interface is not linked from public navigation. If access is
denied, check the OAuth callback, `ADMIN_EMAIL`, `ADMIN_GITHUB_ID`, and the
verified primary GitHub email.

## Write and publish

1. Select **Create Article** in the dashboard.
2. Enter a title and description. The slug is generated from the title and can
   be edited before publication.
3. Write with the toolbar or Markdown shortcuts. Use the media picker for
   Cloudinary images, select a category, and enter comma-separated tags.
4. Configure featured status, comments, and SEO fields. Draft changes autosave
   after a short pause. A stale save is rejected rather than overwriting a
   newer edit.
5. Use **Preview** to check the actual public renderer. Draft previews are
   private and excluded from search indexing.
6. Select **Publish** to make the revision public, or choose a future date and
   **Save & schedule**. Scheduling is stored in UTC; the editor displays
   Asia/Kolkata time.

Editing a published article updates the working draft, not its live published
revision. Select **Publish changes** to replace the live revision. Changing a
published slug creates a permanent redirect when the new revision is published.

## Organize and maintain

- **Articles**: search and filter by status; edit, preview, publish, schedule,
  archive, restore, or move articles to trash.
- **Categories / Tags**: manage names and slugs. Reassign an article before
  deleting a category that is still in use.
- **Media**: upload supported images, set alt text/captions, copy URLs, and
  delete only unused assets.
- **Comments**: submissions are pending moderation. Approve, reject, mark spam,
  or reply; commenter email addresses are private.
- **Subscribers**: only confirmed addresses are active. Export is an
  administrator-only action. Unsubscribe requests update the subscriber record.
- **Newsletter sends**: a send control is available for published articles.
  It requires an explicit confirmation, is disabled outside production, and
  sends only to confirmed subscribers through Resend.
- **Settings**: change blog copy, author details, and feature availability. No
  environment secrets are editable in the dashboard.

The database contains revision snapshots for published versions and periodic
meaningful edits. Do not treat revision history as a substitute for backups.
Use Neon backups and Cloudinary's account tools for recovery.

## Safe MDX import

The importer reads MD/MDX as text; it never compiles or executes MDX. It
preserves source files and defaults to a dry run:

```powershell
npm run cms:import-mdx
```

Review the report, configure the database, and sign in once as the administrator
before importing. Apply with:

```powershell
npm run cms:import-mdx -- --apply
```

Existing slugs are skipped, not overwritten. Unsupported custom component names
are reported. Keep a database backup before applying imports.
