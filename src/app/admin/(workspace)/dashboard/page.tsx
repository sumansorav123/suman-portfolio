import { requireAdmin } from "@/lib/admin-auth";
import Link from "next/link";
import { ArrowRight, BookOpen, Eye, FilePlus2, MessageSquare, Users } from "lucide-react";
import { db } from "@/lib/db";

export default async function AdminDashboard() {
  await requireAdmin();
  const now = new Date();
  const [total, published, drafts, scheduled, views, comments, subscribers, categories, recent, nextScheduled, popular] = await Promise.all([
    db.post.count({ where: { status: { not: "TRASHED" } } }),
    db.post.count({ where: { status: "PUBLISHED" } }),
    db.post.count({ where: { status: "DRAFT" } }),
    db.post.count({ where: { status: "SCHEDULED" } }),
    db.postView.count(),
    db.comment.count(),
    db.subscriber.count({ where: { status: "ACTIVE" } }),
    db.category.count(),
    db.post.findMany({ where: { status: { not: "TRASHED" } }, orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, slug: true, status: true, updatedAt: true } }),
    db.post.findMany({ where: { status: "SCHEDULED", scheduledAt: { gte: now } }, orderBy: { scheduledAt: "asc" }, take: 3, select: { id: true, title: true, scheduledAt: true } }),
    db.post.findMany({ where: { status: "PUBLISHED" }, orderBy: { views: { _count: "desc" } }, take: 5, select: { id: true, title: true, slug: true, _count: { select: { views: true } } } }),
  ]);
  const stats = [
    { label: "Total articles", value: total, icon: BookOpen },
    { label: "Published", value: published, icon: Eye },
    { label: "Drafts", value: drafts, icon: FilePlus2 },
    { label: "Scheduled", value: scheduled, icon: BookOpen },
    { label: "Article views", value: views, icon: Eye },
    { label: "Comments", value: comments, icon: MessageSquare },
    { label: "Subscribers", value: subscribers, icon: Users },
    { label: "Categories", value: categories, icon: BookOpen },
  ];

  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Overview</span><h1>Dashboard</h1><p>Your publishing activity, all in one place.</p></div><Link href="/admin/blog/new" className="button"><FilePlus2 size={16} /> Create article</Link></header>
      <section className="admin-stats-grid" aria-label="Publishing statistics">
        {stats.map(({ label, value, icon: Icon }) => <article className="admin-stat-card" key={label}><div className="admin-stat-top"><span>{label}</span><Icon size={16} /></div><strong>{value.toLocaleString()}</strong><small>Live database total</small></article>)}
      </section>
      <div className="admin-dashboard-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><span className="section-kicker">Your content</span><h2>Recently updated</h2></div><Link href="/admin/blog" className="admin-inline-link">All articles <ArrowRight size={14} /></Link></div>
          {recent.length ? <div className="admin-recent-list">{recent.map((post) => <Link className="admin-recent-row" href={`/admin/blog/${post.id}/edit`} key={post.id}><span className={`admin-status-dot ${post.status.toLowerCase()}`} /><span className="admin-recent-title">{post.title || "Untitled article"}<small>Updated {post.updatedAt.toLocaleDateString()}</small></span><span className={`admin-status-pill ${post.status.toLowerCase()}`}>{post.status.toLowerCase()}</span></Link>)}</div> : <div className="admin-empty"><strong>No articles yet</strong><p>Create a draft to start your writing workflow.</p><Link className="admin-inline-link" href="/admin/blog/new">Create your first article <ArrowRight size={14} /></Link></div>}
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><span className="section-kicker">Coming up</span><h2>Scheduled</h2></div><Link href="/admin/blog?status=SCHEDULED" className="admin-inline-link">View queue <ArrowRight size={14} /></Link></div>
          {nextScheduled.length ? <div className="admin-recent-list">{nextScheduled.map((post) => <div className="admin-recent-row" key={post.id}><span className="admin-schedule-date">{post.scheduledAt?.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span><span className="admin-recent-title">{post.title}<small>{post.scheduledAt?.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata", timeZoneName: "short" })}</small></span></div>)}</div> : <div className="admin-empty"><strong>Nothing scheduled</strong><p>Articles scheduled for later will appear here.</p><Link className="admin-inline-link" href="/admin/blog">Manage articles <ArrowRight size={14} /></Link></div>}
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><span className="section-kicker">Reader activity</span><h2>Most viewed</h2></div><Link href="/admin/analytics" className="admin-inline-link">Analytics <ArrowRight size={14} /></Link></div>
          {popular.length && popular.some((post) => post._count.views > 0) ? <div className="admin-recent-list">{popular.filter((post) => post._count.views > 0).map((post) => <Link className="admin-recent-row" href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" key={post.id}><span className="admin-recent-title">{post.title}<small>Published article</small></span><span className="admin-view-total"><Eye size={14} /> {post._count.views}</span></Link>)}</div> : <div className="admin-empty"><strong>No views recorded yet</strong><p>Published article views appear here as readers visit.</p></div>}
        </section>
        <section className="admin-panel admin-quick-actions">
          <div className="admin-panel-heading"><div><span className="section-kicker">Shortcuts</span><h2>Quick actions</h2></div></div>
          <Link className="admin-quick-action" href="/admin/blog/new"><FilePlus2 size={17} /><span>Create an article<small>Open a new draft in the editor</small></span><ArrowRight size={15} /></Link>
          <Link className="admin-quick-action" href="/admin/categories"><BookOpen size={17} /><span>Manage categories<small>Organize your engineering journal</small></span><ArrowRight size={15} /></Link>
          <Link className="admin-quick-action" href="/blog" target="_blank" rel="noreferrer"><Eye size={17} /><span>View public blog<small>See the live reader experience</small></span><ArrowRight size={15} /></Link>
        </section>
      </div>
    </div>
  );
}
