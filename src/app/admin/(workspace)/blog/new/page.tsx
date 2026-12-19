import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { AdminArticleEditor } from "@/components/admin-article-editor";

export default async function NewArticlePage() {
  await requireAdmin();
  const [categories, tags] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.tag.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);
  return <AdminArticleEditor categories={categories} existingTags={tags.map((tag) => tag.name)} />;
}
