import { auth } from "@/../auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export async function isAdminSession() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  const allowedGithubId = process.env.ADMIN_GITHUB_ID?.trim();
  if (allowedGithubId) {
    const account = await db.account.findFirst({
      where: { userId, provider: "github", providerAccountId: allowedGithubId },
      select: { userId: true },
    });
    if (account) return session.user;
  }

  const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (allowedEmail && session.user.email?.toLowerCase() === allowedEmail) {
    const verifiedUser = await db.user.findFirst({
      where: { id: userId, email: allowedEmail, emailVerified: { not: null }, accounts: { some: { provider: { in: ["github", "google"] } } } },
      select: { id: true },
    });
    if (verifiedUser) return session.user;
  }

  return null;
}

export async function requireAdmin() {
  const user = await isAdminSession();
  if (!user) redirect("/admin/login");
  return user;
}
