import { z } from "zod";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const parsed = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "This unsubscribe link is invalid." }, { status: 400 });
  const subscriber = await db.subscriber.findUnique({ where: { unsubscribeToken: parsed.data.token }, select: { id: true } });
  if (!subscriber) return Response.json({ error: "This unsubscribe link is invalid or has expired." }, { status: 404 });
  await db.subscriber.update({
    where: { id: subscriber.id },
    data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date(), confirmationKey: null },
  });
  return Response.json({ ok: true, message: "You have been unsubscribed." });
}
