import { randomBytes } from "node:crypto";
import { Resend } from "resend";
import { z } from "zod";
import { db, isDatabaseConfigured } from "@/lib/db";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
import { site } from "@/config/site";

const subscriptionSchema = z.object({
  email: z.string().trim().email().max(254),
  website: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return Response.json({ error: "Newsletter subscriptions are unavailable." }, { status: 503 });
  const allowed = await consumePublicRateLimit("newsletter", request, 3, 60 * 60);
  if (!allowed) return Response.json({ error: "Please wait before trying again." }, { status: 429 });
  const parsed = subscriptionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (parsed.data.website) return Response.json({ ok: true, message: "If this address can subscribe, a confirmation email will be sent." });

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return Response.json({ error: "Email confirmation is not configured yet." }, { status: 503 });

  const email = parsed.data.email.toLowerCase();
  const existing = await db.subscriber.findUnique({ where: { email } });
  if (existing?.status === "ACTIVE") {
    return Response.json({ ok: true, message: "If this address can subscribe, a confirmation email will be sent." });
  }
  const confirmationKey = randomBytes(32).toString("hex");
  const unsubscribeToken = existing?.unsubscribeToken ?? randomBytes(32).toString("hex");
  const subscriber = await db.subscriber.upsert({
    where: { email },
    create: { email, status: "PENDING", confirmationKey, unsubscribeToken },
    update: { status: "PENDING", confirmationKey, unsubscribeToken, confirmedAt: null, unsubscribedAt: null },
  });
  const confirmationUrl = `${site.siteUrl}/api/blog/subscribe/confirm?token=${confirmationKey}`;
  const unsubscribeUrl = `${site.siteUrl}/blog/unsubscribe?token=${unsubscribeToken}`;
  const response = await new Resend(apiKey).emails.send({
    from,
    to: [email],
    subject: "Confirm your Engineering Journal subscription",
    text: `Confirm your subscription to Suman Sorav's Engineering Journal: ${confirmationUrl}\n\nYou can unsubscribe at any time: ${unsubscribeUrl}`,
    html: `<p>Confirm your subscription to ${escapeHtml(site.name)}'s Engineering Journal.</p><p><a href="${confirmationUrl}">Confirm subscription</a></p><p><a href="${unsubscribeUrl}">Unsubscribe</a></p>`,
  });
  if (response.error) {
    await db.subscriber.update({ where: { id: subscriber.id }, data: { status: "PENDING" } });
    return Response.json({ error: "The confirmation email could not be sent. Please try again later." }, { status: 502 });
  }
  return Response.json({ ok: true, message: "Check your inbox to confirm your subscription." }, { status: 202 });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}
