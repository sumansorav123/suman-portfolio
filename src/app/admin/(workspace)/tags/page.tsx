import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { AdminTagManager } from "@/components/admin-tag-manager";

export default async function AdminTagsPage() {
  await requireAdmin();
  const tags = await db.tag.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Organization</span><h1>Tags</h1><p>Manage article tags, check usage, and merge duplicate topics.</p></div></header>
      <AdminTagManager tags={tags.map(({ _count, ...tag }) => ({ ...tag, count: _count.posts }))} />
    </div>
  );
}
