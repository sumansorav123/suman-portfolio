import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { AdminSubscriberManager } from "@/components/admin-subscriber-manager";

export default async function AdminSubscribersPage() {
  await requireAdmin();
  const subscribers = await db.subscriber.findMany({
    select: { id: true, email: true, status: true, createdAt: true, confirmedAt: true },
    orderBy: { createdAt: "desc" },
    take: 1000,
  });
  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Engagement</span><h1>Subscribers</h1><p>Only confirmed addresses are eligible for newsletters. Keep exports private and handle addresses with care.</p></div></header>
      <AdminSubscriberManager subscribers={subscribers.map((subscriber) => ({ ...subscriber, createdAt: subscriber.createdAt.toISOString(), confirmedAt: subscriber.confirmedAt?.toISOString() ?? null }))} />
    </div>
  );
}
