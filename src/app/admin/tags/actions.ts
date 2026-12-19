"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

const tagSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1).max(50),
});

function slugify(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function saveTag(input: unknown) {
  const admin = await requireAdmin();
  const parsed = tagSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid tag." };
  const { id, name } = parsed.data;
  const slug = slugify(name);
  if (!slug) return { ok: false as const, error: "Tag names must include letters or numbers." };
  try {
    const tag = id
      ? await db.tag.update({ where: { id }, data: { name, slug } })
      : await db.tag.create({ data: { name, slug } });
    await db.auditLog.create({ data: { actorId: admin.id, action: id ? "tag.update" : "tag.create", entity: "tag", entityId: tag.id } });
    revalidatePath("/admin/tags");
    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    return { ok: true as const };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return { ok: false as const, error: "A tag with this name or URL slug already exists." };
    }
    throw error;
  }
}

export async function mergeTags(sourceId: string, targetId: string) {
  const admin = await requireAdmin();
  if (sourceId === targetId) return { ok: false as const, error: "Choose two different tags." };
  await db.$transaction(async (tx) => {
    const [source, target] = await Promise.all([
      tx.tag.findUnique({ where: { id: sourceId }, include: { posts: { select: { postId: true } } } }),
      tx.tag.findUnique({ where: { id: targetId }, select: { id: true } }),
    ]);
    if (!source || !target) throw new Error("One of the selected tags no longer exists.");
    if (source.posts.length) {
      await tx.postTag.createMany({
        data: source.posts.map(({ postId }) => ({ postId, tagId: targetId })),
        skipDuplicates: true,
      });
    }
    await tx.tag.delete({ where: { id: sourceId } });
    await tx.auditLog.create({ data: { actorId: admin.id, action: "tag.merge", entity: "tag", entityId: targetId, details: { mergedTagId: sourceId } } });
  });
  revalidatePath("/admin/tags");
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { ok: true as const };
}

export async function deleteTag(id: string) {
  const admin = await requireAdmin();
  await db.$transaction(async (tx) => {
    await tx.tag.delete({ where: { id } });
    await tx.auditLog.create({ data: { actorId: admin.id, action: "tag.delete", entity: "tag", entityId: id } });
  });
  revalidatePath("/admin/tags");
  revalidatePath("/admin/blog");
  return { ok: true as const };
}
