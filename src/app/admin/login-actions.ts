"use server";

import { signIn } from "@/../auth";
import { checkAdminLoginRateLimit } from "@/lib/admin-rate-limit";
import { redirect } from "next/navigation";

export async function startAdminLogin(provider: "github" | "google") {
  if (provider !== "github" && provider !== "google") throw new Error("Unknown provider");
  const allowed = await checkAdminLoginRateLimit();
  if (!allowed) redirect("/admin/login?error=rate-limit");
  await signIn(provider, { redirectTo: "/admin/dashboard" });
}
