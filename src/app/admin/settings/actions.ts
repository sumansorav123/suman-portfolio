"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

const settingsSchema = z.object({
  blogName: z.string().trim().min(2).max(100),
  description: z.string().trim().max(320),
  authorName: z.string().trim().min(2).max(100),
  authorBiography: z.string().trim().max(1000),
  profileImage: z.string().trim().max(2048).nullable(),
  defaultCover: z.string().trim().max(2048).nullable(),
  defaultSeoTitle: z.string().trim().max(200).nullable(),
  defaultSeoDescription: z.string().trim().max(320).nullable(),
  articlesPerPage: z.coerce.number().int().min(1).max(50),
  commentsEnabled: z.boolean(),
  newsletterEnabled: z.boolean(),
  timezone: z.enum(["Asia/Kolkata", "UTC"]),
  socialLinks: z.object({
    github: z.string().url().or(z.literal("")),
    linkedin: z.string().url().or(z.literal("")),
    website: z.string().url().or(z.literal("")),
  }),
});

export async function saveBlogSettings(input: unknown) {
  const admin = await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid blog settings." };
  const data = {
    ...parsed.data,
    socialLinks: parsed.data.socialLinks as Prisma.InputJsonValue,
  };
  await db.blogSettings.upsert({ where: { id: "global" }, create: { id: "global", ...data }, update: data });
  await db.auditLog.create({ data: { actorId: admin.id, action: "settings.blog.update", entity: "settings", entityId: "global" } });
  revalidatePath("/");
  revalidatePath("/blog");
  return { ok: true as const };
}
