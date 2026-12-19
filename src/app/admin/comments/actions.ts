"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export async function moderateComment(id: string, status: "APPROVED" | "REJECTED" | "SPAM") {
  const admin = await requireAdmin();
  const comment = await db.comment.update({ where: { id }, data: { status }, select: { id: true, post: { select: { slug: true } } } });
  await db.auditLog.create({ data: { actorId: admin.id, action: `comment.${status.toLowerCase()}`, entity: "comment", entityId: id } });
  revalidatePath(`/blog/${comment.post.slug}`);
  return { ok: true as const };
}

export async function replyToComment(id: string, body: string) {
  const admin = await requireAdmin();
  const parsed = z.string().trim().min(2).max(5000).safeParse(body);
  if (!parsed.success) return { ok: false as const, error: "Replies must contain 2–5000 characters." };
  const parent = await db.comment.findUnique({ where: { id }, include: { post: { select: { id: true, slug: true } } } });
  if (!parent || parent.parentId) return { ok: false as const, error: "The comment can no longer be replied to." };
  const reply = await db.comment.create({
    data: {
      postId: parent.post.id,
      authorId: admin.id,
      parentId: parent.id,
      name: admin.name ?? "Suman Sorav",
      email: admin.email ?? process.env.ADMIN_EMAIL ?? "",
      body: parsed.data,
      status: "APPROVED",
    },
  });
  await db.auditLog.create({ data: { actorId: admin.id, action: "comment.reply", entity: "comment", entityId: reply.id, details: { parentId: id } } });
  revalidatePath(`/blog/${parent.post.slug}`);
  return { ok: true as const };
}

export async function deleteComment(id: string) {
  const admin = await requireAdmin();
  const comment = await db.comment.findUnique({ where: { id }, select: { id: true, post: { select: { slug: true } } } });
  if (!comment) return { ok: false as const, error: "Comment not found." };
  await db.comment.delete({ where: { id } });
  await db.auditLog.create({ data: { actorId: admin.id, action: "comment.delete", entity: "comment", entityId: id } });
  revalidatePath(`/blog/${comment.post.slug}`);
  return { ok: true as const };
}
