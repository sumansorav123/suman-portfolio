import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Code2, ShieldCheck } from "lucide-react";
import { startAdminLogin } from "@/app/admin/login-actions";
import { isAdminSession } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Administrator sign in",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdminSession()) redirect("/admin/dashboard");
  const github = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);
  const google = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && process.env.ADMIN_EMAIL);
  const { error } = await searchParams;
  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <Link href="/" className="admin-brand">suman<span>.</span><small>STUDIO</small></Link>
        <div className="admin-login-icon"><ShieldCheck size={23} /></div>
        <span className="section-kicker">Private workspace</span>
        <h1>Sign in to your studio</h1>
        <p>Only the configured administrator account can access publishing tools.</p>
        {error === "rate-limit" && <div className="admin-alert" role="alert">Too many sign-in attempts. Please wait 15 minutes and try again.</div>}
        {error && error !== "rate-limit" && <p role="alert">Sign-in failed. Check your authorized account and original login provider.</p>}
        {github && <form action={startAdminLogin.bind(null, "github")}>
          <button type="submit" className="button admin-github-button"><Code2 size={17} /> Continue with GitHub</button>
        </form>}
        {google && <form action={startAdminLogin.bind(null, "google")}>
          <button type="submit" className="button admin-github-button">Continue with Google</button>
        </form>}
        {!github && !google && <p>Administrator sign-in has not been configured.</p>}
        <div className="admin-login-foot"><ShieldCheck size={14} /> Account allowlist enforced on the server</div>
        <Link className="admin-login-back" href="/">Back to portfolio</Link>
      </div>
    </div>
  );
}
