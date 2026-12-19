"use client";

import { useState } from "react";
import { Check, Save } from "lucide-react";
import { saveBlogSettings } from "@/app/admin/settings/actions";

type Settings = {
  blogName: string;
  description: string;
  authorName: string;
  authorBiography: string;
  profileImage: string | null;
  defaultCover: string | null;
  defaultSeoTitle: string | null;
  defaultSeoDescription: string | null;
  articlesPerPage: number;
  commentsEnabled: boolean;
  newsletterEnabled: boolean;
  timezone: string;
  socialLinks: { github?: string; linkedin?: string; website?: string };
};

export function AdminBlogSettings({ initial }: { initial: Settings }) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const result = await saveBlogSettings({ ...values, socialLinks: { github: values.socialLinks.github ?? "", linkedin: values.socialLinks.linkedin ?? "", website: values.socialLinks.website ?? "" } });
      if (!result.ok) setError(result.error);
      else setStatus("Settings saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save blog settings.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-settings-form" onSubmit={(event) => void submit(event)}>
      <section className="admin-settings-card"><h2>Blog identity</h2><div className="admin-settings-fields">
        <label><span className="admin-field-label">Blog name</span><input className="input-control" required maxLength={100} value={values.blogName} onChange={(event) => set("blogName", event.target.value)} /></label>
        <label><span className="admin-field-label">Author name</span><input className="input-control" required maxLength={100} value={values.authorName} onChange={(event) => set("authorName", event.target.value)} /></label>
        <label className="admin-field-full"><span className="admin-field-label">Blog description</span><textarea className="input-control admin-field-textarea" maxLength={320} value={values.description} onChange={(event) => set("description", event.target.value)} /></label>
        <label className="admin-field-full"><span className="admin-field-label">Author biography</span><textarea className="input-control admin-field-textarea" maxLength={1000} value={values.authorBiography} onChange={(event) => set("authorBiography", event.target.value)} /></label>
        <label><span className="admin-field-label">Profile image URL</span><input className="input-control" value={values.profileImage ?? ""} onChange={(event) => set("profileImage", event.target.value || null)} /></label>
        <label><span className="admin-field-label">Default cover image URL</span><input className="input-control" value={values.defaultCover ?? ""} onChange={(event) => set("defaultCover", event.target.value || null)} /></label>
      </div></section>
      <section className="admin-settings-card"><h2>Publishing & discovery</h2><div className="admin-settings-fields">
        <label><span className="admin-field-label">Articles per page</span><input className="input-control" type="number" min={1} max={50} value={values.articlesPerPage} onChange={(event) => set("articlesPerPage", Number(event.target.value))} /></label>
        <label><span className="admin-field-label">Default timezone</span><select className="select-control" value={values.timezone} onChange={(event) => set("timezone", event.target.value)}><option value="Asia/Kolkata">Asia/Kolkata</option><option value="UTC">UTC</option></select></label>
        <label><span className="admin-field-label">Default SEO title</span><input className="input-control" maxLength={200} value={values.defaultSeoTitle ?? ""} onChange={(event) => set("defaultSeoTitle", event.target.value || null)} /></label>
        <label><span className="admin-field-label">Default SEO description</span><input className="input-control" maxLength={320} value={values.defaultSeoDescription ?? ""} onChange={(event) => set("defaultSeoDescription", event.target.value || null)} /></label>
        <label><span className="admin-field-label">GitHub URL</span><input className="input-control" value={values.socialLinks.github ?? ""} onChange={(event) => set("socialLinks", { ...values.socialLinks, github: event.target.value })} /></label>
        <label><span className="admin-field-label">LinkedIn URL</span><input className="input-control" value={values.socialLinks.linkedin ?? ""} onChange={(event) => set("socialLinks", { ...values.socialLinks, linkedin: event.target.value })} /></label>
        <label className="admin-field-full"><span className="admin-field-label">Website URL</span><input className="input-control" value={values.socialLinks.website ?? ""} onChange={(event) => set("socialLinks", { ...values.socialLinks, website: event.target.value })} /></label>
      </div>
      <label className="admin-toggle"><input type="checkbox" checked={values.commentsEnabled} onChange={(event) => set("commentsEnabled", event.target.checked)} /><span>Enable moderated comments by default</span></label>
      <label className="admin-toggle"><input type="checkbox" checked={values.newsletterEnabled} onChange={(event) => set("newsletterEnabled", event.target.checked)} /><span>Show newsletter sign-up on the public blog</span></label>
      </section>
      {error && <div className="admin-alert" role="alert">{error}</div>}
      {status && <div className="admin-notice" role="status"><Check size={14} />{status}</div>}
      <button className="button" disabled={busy} type="submit"><Save size={15} />{busy ? "Saving…" : "Save settings"}</button>
    </form>
  );
}
