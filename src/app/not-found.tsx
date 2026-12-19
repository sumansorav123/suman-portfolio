import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return <div className="container page-shell"><div className="page-heading"><span className="section-kicker">404 · Not found</span><h1>This page wandered off.</h1><p>The link may be outdated, or the page may not have been published yet.</p><div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}><Link className="button" href="/"><ArrowLeft size={14} /> Back home</Link><Link className="button button-outline" href="/projects"><Search size={14} /> Browse projects</Link></div></div></div>;
}
