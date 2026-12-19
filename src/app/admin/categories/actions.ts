"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

const categorySchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).default(""),
  icon: z.string().trim().max(40).optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

function slugify(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function saveCategory(input: unknown) {
  const admin = await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid category." };
  const { id, ...data } = parsed.data;
  const slug = slugify(data.name);
  try {
    const category = id
      ? await db.category.update({ where: { id }, data: { ...data, slug } })
      : await db.category.create({ data: { ...data, slug } });
    await db.auditLog.create({ data: { actorId: admin.id, action: id ? "category.update" : "category.create", entity: "category", entityId: category.id } });
    revalidatePath("/admin/categories");
    revalidatePath("/admin/blog");
    return { ok: true as const };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return { ok: false as const, error: "A category with this name or URL slug already exists." };
    }
    throw error;
  }
}

export async function deleteCategory(id: string, reassignTo: string | null) {
  const admin = await requireAdmin();
  if (reassignTo === id) return { ok: false as const, error: "Choose a different category to reassign articles." };
  const category = await db.category.findUnique({ where: { id }, include: { _count: { select: { posts: true } } } });
  if (!category) return { ok: false as const, error: "Category not found." };
  if (category._count.posts > 0 && !reassignTo) return { ok: false as const, error: "Select a category for the articles first." };
  if (reassignTo && !(await db.category.findUnique({ where: { id: reassignTo }, select: { id: true } }))) {
    return { ok: false as const, error: "The replacement category no longer exists." };
  }
  await db.$transaction(async (tx) => {
    if (category._count.posts > 0) await tx.post.updateMany({ where: { categoryId: id }, data: { categoryId: reassignTo } });
    await tx.category.delete({ where: { id } });
    await tx.auditLog.create({ data: { actorId: admin.id, action: "category.delete", entity: "category", entityId: id } });
  });
  revalidatePath("/admin/categories");
  revalidatePath("/admin/blog");
  revalidatePath("/");
  return { ok: true as const };
}
