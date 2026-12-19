import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export async function checkAdminLoginRateLimit() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET must be configured before admin login is enabled.");

  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const remoteAddress = forwardedFor?.split(",")[0]?.trim() || "unknown";
  const key = createHmac("sha256", secret).update(remoteAddress).digest("hex");
  const now = new Date();
  const attempt = await db.loginAttempt.findUnique({ where: { key } });

  if (attempt?.blockedUntil && attempt.blockedUntil > now) return false;

  if (!attempt || now.getTime() - attempt.windowStartedAt.getTime() >= WINDOW_MS) {
    await db.loginAttempt.upsert({
      where: { key },
      create: { key, attempts: 1, windowStartedAt: now },
      update: { attempts: 1, windowStartedAt: now, blockedUntil: null },
    });
    return true;
  }

  const attempts = attempt.attempts + 1;
  await db.loginAttempt.update({
    where: { key },
    data: {
      attempts,
      blockedUntil: attempts >= MAX_ATTEMPTS ? new Date(now.getTime() + WINDOW_MS) : null,
    },
  });
  return attempts <= MAX_ATTEMPTS;
}
