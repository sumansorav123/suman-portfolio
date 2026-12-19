import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { AdminCategoryManager } from "@/components/admin-category-manager";

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Organization</span><h1>Categories</h1><p>Create and manage article categories. Articles can be reassigned before a category is removed.</p></div></header>
      <AdminCategoryManager categories={categories.map(({ _count, ...category }) => ({ ...category, count: _count.posts }))} />
    </div>
  );
}
