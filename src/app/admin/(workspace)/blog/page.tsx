import { requireAdmin } from "@/lib/admin-auth";
import Link from "next/link";
import { FilePlus2, Search } from "lucide-react";
import { db } from "@/lib/db";
import { AdminPostActions } from "@/components/admin-post-actions";

const statuses = ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED", "TRASHED"] as const;

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const status = statuses.find((item) => item === params.status);
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 20;
  const where = {
    ...(status ? { status } : {}),
    ...(query ? { OR: [{ title: { contains: query, mode: "insensitive" as const } }, { slug: { contains: query, mode: "insensitive" as const } }] } : {}),
  };
  const [posts, total, categories] = await Promise.all([
    db.post.findMany({
      where,
      include: { category: { select: { name: true } }, tags: { include: { tag: { select: { name: true } } } }, _count: { select: { views: true, comments: true } } },
      orderBy: { updatedAt: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    db.post.count({ where }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Content</span><h1>Articles</h1><p>Search, review, and manage your blog posts.</p></div><Link href="/admin/blog/new" className="button"><FilePlus2 size={16} /> Create article</Link></header>
      <form className="admin-filter-bar" action="/admin/blog">
        <label className="admin-search"><Search size={16} /><input className="input-control" name="q" defaultValue={query} placeholder="Search title or slug" aria-label="Search articles" /></label>
        <select className="select-control" name="status" defaultValue={status ?? ""} aria-label="Filter by status"><option value="">All statuses</option>{statuses.map((item) => <option value={item} key={item}>{item.toLowerCase()}</option>)}</select>
        <button type="submit" className="button button-outline button-small">Filter</button>
        {query || status ? <Link className="admin-reset-filter" href="/admin/blog">Clear filters</Link> : null}
      </form>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Article</th><th>Category</th><th>Tags</th><th>Status</th><th>Views</th><th>Comments</th><th>Updated</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
          <tbody>{posts.map((post) => <tr key={post.id}>
            <td><Link className="admin-table-title" href={`/admin/blog/${post.id}/edit`}>{post.title || "Untitled article"}</Link><span className="admin-table-slug">/blog/{post.slug}</span></td>
            <td>{post.category?.name ?? <span className="subtle">Uncategorized</span>}</td>
            <td><div className="admin-table-tags">{post.tags.slice(0, 2).map(({ tag }) => <span className="tag" key={tag.name}>{tag.name}</span>)}{post.tags.length > 2 && <span className="subtle">+{post.tags.length - 2}</span>}</div></td>
            <td><span className={`admin-status-pill ${post.status.toLowerCase()}`}>{post.status.toLowerCase()}</span></td>
            <td>{post._count.views.toLocaleString()}</td>
            <td>{post._count.comments.toLocaleString()}</td>
            <td>{post.updatedAt.toLocaleDateString()}</td>
            <td><AdminPostActions id={post.id} title={post.title} slug={post.slug} status={post.status} /></td>
          </tr>)}</tbody>
        </table>
        {!posts.length && <div className="admin-empty"><strong>{query || status ? "No articles match these filters" : "No articles yet"}</strong><p>{query || status ? "Try a different search or status." : "Create your first draft to begin publishing."}</p>{!query && !status && <Link className="admin-inline-link" href="/admin/blog/new">Create an article <FilePlus2 size={14} /></Link>}</div>}
      </div>
      <footer className="admin-pagination"><span>Showing {total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, total)} of {total}</span><div>{page > 1 && <Link className="button button-outline button-small" href={pageHref(page - 1, query, status)}>Previous</Link>}{page < pageCount && <Link className="button button-outline button-small" href={pageHref(page + 1, query, status)}>Next</Link>}</div></footer>
      {categories.length > 0 && <span className="visually-hidden">{categories.length} categories available</span>}
    </div>
  );
}

function pageHref(page: number, query: string, status?: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("q", query);
  if (status) params.set("status", status);
  return `/admin/blog?${params}`;
}
