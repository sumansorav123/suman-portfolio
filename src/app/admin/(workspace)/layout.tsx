import type { Metadata } from "next";
import Link from "next/link";
import { AdminSidebar } from "@/components/admin-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminWorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAdmin();
  return (
    <div className="admin-layout">
      <AdminSidebar name={user.name ?? "Suman Sorav"} />
      <div className="admin-main">
        <div className="admin-topbar"><div><span className="admin-topbar-label">Private workspace</span><strong>Good to see you, {user.name?.split(" ")[0] ?? "Suman"}</strong></div><div className="admin-topbar-actions"><ThemeToggle /><Link className="admin-topbar-link" href="/">View portfolio ↗</Link></div></div>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
