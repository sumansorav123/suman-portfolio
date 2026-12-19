import type { Metadata } from "next";
import { BlogUnsubscribeForm } from "@/components/blog-unsubscribe-form";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return <div className="container page-shell"><div className="admin-login-card"><span className="section-kicker">Email preferences</span><h1>Unsubscribe from the journal</h1><p>This will stop future newsletter emails for this address.</p><BlogUnsubscribeForm token={token} /></div></div>;
}
