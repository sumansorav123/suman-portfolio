"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export async function updateSubscriberStatus(id: string, status: "ACTIVE" | "UNSUBSCRIBED") {
  const admin = await requireAdmin();
  const subscriber = await db.subscriber.update({
    where: { id },
    data: {
      status,
      confirmedAt: status === "ACTIVE" ? new Date() : undefined,
      unsubscribedAt: status === "UNSUBSCRIBED" ? new Date() : null,
      confirmationKey: status === "ACTIVE" ? null : undefined,
    },
    select: { id: true },
  });
  await db.auditLog.create({ data: { actorId: admin.id, action: `subscriber.${status.toLowerCase()}`, entity: "subscriber", entityId: subscriber.id } });
  revalidatePath("/admin/subscribers");
}

export async function deleteSubscriber(id: string) {
  const admin = await requireAdmin();
  const subscriber = await db.subscriber.delete({ where: { id }, select: { id: true } });
  await db.auditLog.create({ data: { actorId: admin.id, action: "subscriber.delete", entity: "subscriber", entityId: subscriber.id } });
  revalidatePath("/admin/subscribers");
}
