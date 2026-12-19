"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  ChevronLeft,
  FileText,
  FolderKanban,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Users,
  Settings,
  Tags,
  X,
} from "lucide-react";
import { adminSignOut } from "@/app/admin/signout-actions";

const links = [
  { section: "Overview", label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { section: "Content", label: "All articles", href: "/admin/blog", icon: FileText },
  { section: "Content", label: "Create article", href: "/admin/blog/new", icon: FolderKanban },
  { section: "Organization", label: "Categories", href: "/admin/categories", icon: FolderKanban },
  { section: "Organization", label: "Tags", href: "/admin/tags", icon: Tags },
  { section: "Organization", label: "Media library", href: "/admin/media", icon: Image },
  { section: "Engagement", label: "Comments", href: "/admin/comments", icon: MessageSquare },
  { section: "Engagement", label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { section: "Engagement", label: "Subscribers", href: "/admin/subscribers", icon: Users },
  { section: "Settings", label: "Blog settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ name }: { name: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <header className="admin-mobile-bar">
        <button className="admin-icon-button" type="button" aria-label="Open admin navigation" onClick={() => setOpen(true)}><Menu size={19} /></button>
        <Link href="/admin/dashboard" className="admin-brand">suman<span>.</span><small>STUDIO</small></Link>
        <span className="admin-mobile-user">{name}</span>
      </header>
      {open && <button className="admin-drawer-backdrop" aria-label="Close navigation" onClick={close} />}
      <aside className={`admin-sidebar${collapsed ? " is-collapsed" : ""}${open ? " is-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <Link href="/admin/dashboard" className="admin-brand">suman<span>.</span><small>STUDIO</small></Link>
          <button className="admin-icon-button admin-collapse-button" type="button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}><ChevronLeft size={17} /></button>
          <button className="admin-icon-button admin-drawer-close" type="button" onClick={close} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map((link, index) => {
            const active = pathname === link.href || (link.href !== "/admin/blog" && link.href !== "/admin/dashboard" && pathname.startsWith(`${link.href}/`));
            const previousSection = links[index - 1]?.section;
            return (
              <div key={link.href}>
                {link.section !== previousSection && <div className="admin-nav-section">{link.section}</div>}
                <Link href={link.href} onClick={close} className={`admin-nav-link${active ? " active" : ""}`} aria-current={active ? "page" : undefined} title={collapsed ? link.label : undefined}>
                  <link.icon size={16} aria-hidden="true" /><span>{link.label}</span>
                </Link>
              </div>
            );
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" className="admin-nav-link"><ChevronLeft size={16} /><span>View website</span></Link>
          <div className="admin-user-card"><span className="admin-avatar">{name.trim().charAt(0).toUpperCase() || "S"}</span><span className="admin-user-name">{name}<small>Administrator</small></span></div>
          <form action={adminSignOut}><button className="admin-nav-link admin-logout" type="submit"><LogOut size={16} /><span>Log out</span></button></form>
        </div>
      </aside>
    </>
  );
}
