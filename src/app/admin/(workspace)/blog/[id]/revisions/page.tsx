import { requireAdmin } from "@/lib/admin-auth";
import { notFound } from "next/navigation";
import { AdminRevisionHistory } from "@/components/admin-revision-history";
import { db } from "@/lib/db";

export default async function AdminArticleRevisions({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const post = await db.post.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      updatedAt: true,
      status: true,
      revisions: {
        orderBy: { createdAt: "desc" },
        take: 30,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          content: true,
          categoryName: true,
          tags: true,
          featured: true,
          readingTime: true,
          wordCount: true,
          createdAt: true,
        },
      },
    },
  });
  if (!post || post.status === "TRASHED") notFound();
  return <AdminRevisionHistory
    postId={post.id}
    postTitle={post.title || "Untitled article"}
    updatedAt={post.updatedAt.toISOString()}
    revisions={post.revisions.map((revision) => ({ ...revision, createdAt: revision.createdAt.toISOString() }))}
  />;
}
