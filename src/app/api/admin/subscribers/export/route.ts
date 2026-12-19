import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function GET() {
  await requireAdmin();
  const subscribers = await db.subscriber.findMany({
    where: { status: "ACTIVE" },
    select: { email: true, confirmedAt: true, createdAt: true },
    orderBy: { confirmedAt: "asc" },
    take: 10000,
  });
  const rows = [
    ["email", "confirmed_at", "created_at"].map(csvCell).join(","),
    ...subscribers.map((item) => [item.email, item.confirmedAt?.toISOString() ?? "", item.createdAt.toISOString()].map(csvCell).join(",")),
  ];
  return new Response(`\uFEFF${rows.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="confirmed-subscribers.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
