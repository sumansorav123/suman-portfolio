import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { AdminBlogSettings } from "@/components/admin-blog-settings";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await db.blogSettings.findUnique({ where: { id: "global" } });
  const socialLinks = settings?.socialLinks && typeof settings.socialLinks === "object" && !Array.isArray(settings.socialLinks)
    ? settings.socialLinks as { github?: string; linkedin?: string; website?: string }
    : {};
  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Settings</span><h1>Blog settings</h1><p>Configure public blog presentation and publishing defaults. Secrets remain in environment configuration.</p></div></header>
      <AdminBlogSettings initial={{
        blogName: settings?.blogName ?? "Engineering journal",
        description: settings?.description ?? "Notes on data engineering, Python, SQL, analytics, and the work of learning in public.",
        authorName: settings?.authorName ?? "Suman Sorav",
        authorBiography: settings?.authorBiography ?? "",
        profileImage: settings?.profileImage ?? null,
        defaultCover: settings?.defaultCover ?? null,
        defaultSeoTitle: settings?.defaultSeoTitle ?? null,
        defaultSeoDescription: settings?.defaultSeoDescription ?? null,
        articlesPerPage: settings?.articlesPerPage ?? 10,
        commentsEnabled: settings?.commentsEnabled ?? true,
        newsletterEnabled: settings?.newsletterEnabled ?? false,
        timezone: settings?.timezone ?? "Asia/Kolkata",
        socialLinks,
      }} />
    </div>
  );
}
