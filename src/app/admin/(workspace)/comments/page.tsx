import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { AdminCommentManager } from "@/components/admin-comment-manager";

export default async function AdminCommentsPage() {
  await requireAdmin();
  const comments = await db.comment.findMany({
    where: { parentId: null },
    include: { post: { select: { title: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Engagement</span><h1>Comments</h1><p>Review and moderate reader comments. Email addresses are visible to admins only.</p></div></header>
      <AdminCommentManager comments={comments.map((comment) => ({ ...comment, createdAt: comment.createdAt.toISOString() }))} />
    </div>
  );
}
