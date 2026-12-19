import { createHmac } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function consumePublicRateLimit(
  action: string,
  request: Request,
  maxAttempts: number,
  windowSeconds: number,
) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return false;
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = createHmac("sha256", secret).update(`${action}:${address}`).digest("hex");
  const now = new Date();
  const [bucket] = await db.$queryRaw<Array<{ attempts: number; blockedUntil: Date | null }>>(Prisma.sql`
    INSERT INTO "PublicRateLimit" ("key", "action", "attempts", "windowStartedAt", "updatedAt")
    VALUES (${key}, ${action}, 1, ${now}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "PublicRateLimit"."windowStartedAt" <= ${now} - (${windowSeconds} * INTERVAL '1 second') THEN 1
        ELSE "PublicRateLimit"."attempts" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "PublicRateLimit"."windowStartedAt" <= ${now} - (${windowSeconds} * INTERVAL '1 second') THEN ${now}
        ELSE "PublicRateLimit"."windowStartedAt"
      END,
      "blockedUntil" = CASE
        WHEN "PublicRateLimit"."blockedUntil" > ${now} THEN "PublicRateLimit"."blockedUntil"
        WHEN "PublicRateLimit"."windowStartedAt" <= ${now} - (${windowSeconds} * INTERVAL '1 second') THEN NULL
        WHEN "PublicRateLimit"."attempts" + 1 > ${maxAttempts} THEN ${now} + (${windowSeconds} * INTERVAL '1 second')
        ELSE NULL
      END,
      "updatedAt" = ${now}
    RETURNING "attempts", "blockedUntil"
  `);
  return Boolean(bucket && bucket.attempts <= maxAttempts && (!bucket.blockedUntil || bucket.blockedUntil <= now));
}
