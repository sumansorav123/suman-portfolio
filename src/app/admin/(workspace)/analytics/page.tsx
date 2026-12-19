import { requireAdmin } from "@/lib/admin-auth";
import Link from "next/link";
import { Eye, Users } from "lucide-react";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { AdminAnalyticsChart } from "@/components/admin-analytics-chart";

const ranges = ["7", "30", "90", "all"] as const;

export default async function AdminAnalyticsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  await requireAdmin();
  const { range: rawRange } = await searchParams;
  const range = ranges.find((item) => item === rawRange) ?? "30";
  const start = range === "all" ? new Date("2000-01-01T00:00:00Z") : new Date(new Date().getTime() - Number(range) * 24 * 60 * 60 * 1000);
  const [daily, popular, referralGroups, totalViews, uniqueReaders] = await Promise.all([
    db.dailyPostAnalytics.groupBy({
      by: ["day"],
      where: { day: { gte: start } },
      _sum: { views: true, uniques: true },
      orderBy: { day: "asc" },
    }),
    db.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { views: { _count: "desc" } },
      take: 10,
      select: { title: true, slug: true, _count: { select: { views: true } } },
    }),
    db.postView.groupBy({ by: ["referrerHost"], where: { viewedAt: { gte: start }, referrerHost: { not: null } }, _count: { _all: true }, orderBy: { _count: { referrerHost: "desc" } }, take: 10 }),
    db.postView.count({ where: { viewedAt: { gte: start } } }),
    db.$queryRaw<Array<{ count: bigint }>>(Prisma.sql`SELECT COUNT(DISTINCT "visitorHash") AS count FROM "PostView" WHERE "viewedAt" >= ${start}`),
  ]);
  const chartData = daily.map((item) => ({
    day: item.day.toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" }),
    views: item._sum.views ?? 0,
    uniques: item._sum.uniques ?? 0,
  }));
  const popularWithViews = popular.filter((post) => post._count.views > 0);

  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Engagement</span><h1>Analytics</h1><p>Privacy-conscious, first-party article traffic. Unique readers are estimated using a random, rotating browser identifier.</p></div></header>
      <nav className="admin-range-tabs" aria-label="Analytics date range">{[["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All time"]].map(([value, label]) => <Link className={range === value ? "active" : ""} href={`/admin/analytics?range=${value}`} key={value}>{label}</Link>)}</nav>
      <section className="admin-stats-grid admin-analytics-stats"><article className="admin-stat-card"><div className="admin-stat-top"><span>Article views</span><Eye size={16} /></div><strong>{totalViews.toLocaleString()}</strong><small>Recorded page views</small></article><article className="admin-stat-card"><div className="admin-stat-top"><span>Estimated unique readers</span><Users size={16} /></div><strong>{Number(uniqueReaders[0]?.count ?? 0).toLocaleString()}</strong><small>Not a cross-device identity</small></article></section>
      <section className="admin-panel admin-chart-panel"><div className="admin-panel-heading"><div><span className="section-kicker">Traffic</span><h2>Views over time</h2></div><span className="admin-chart-legend"><i /> Views <i className="unique" /> Estimated uniques</span></div><AdminAnalyticsChart data={chartData} /></section>
      <div className="admin-dashboard-grid admin-analytics-grid">
        <section className="admin-panel"><div className="admin-panel-heading"><div><span className="section-kicker">Reader activity</span><h2>Top articles</h2></div></div>{popularWithViews.length ? <div className="admin-recent-list">{popularWithViews.map((post) => <Link className="admin-recent-row" href={`/blog/${post.slug}`} key={post.slug}><span className="admin-recent-title">{post.title}<small>/blog/{post.slug}</small></span><span className="admin-view-total"><Eye size={14} /> {post._count.views}</span></Link>)}</div> : <div className="admin-empty"><strong>No popular articles yet</strong><p>Publish articles to begin collecting view data.</p></div>}</section>
        <section className="admin-panel"><div className="admin-panel-heading"><div><span className="section-kicker">Discovery</span><h2>Referral hosts</h2></div></div>{referralGroups.length ? <div className="admin-recent-list">{referralGroups.map((item) => <div className="admin-recent-row" key={item.referrerHost}><span className="admin-recent-title">{item.referrerHost}<small>External referral domain</small></span><span>{item._count._all}</span></div>)}</div> : <div className="admin-empty"><strong>No referral data</strong><p>Referrer hosts will appear when readers arrive from another website.</p></div>}</section>
      </div>
    </div>
  );
}
