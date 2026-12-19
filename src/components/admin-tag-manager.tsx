"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRightLeft, Pencil, Plus, Trash2, X } from "lucide-react";
import { deleteTag, mergeTags, saveTag } from "@/app/admin/tags/actions";

type TagItem = { id: string; name: string; slug: string; count: number };

export function AdminTagManager({ tags }: { tags: TagItem[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<TagItem | null>(null);
  const [name, setName] = useState("");
  const [mergeTarget, setMergeTarget] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function reset() {
    setEditing(null);
    setName("");
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await saveTag({ id: editing?.id, name });
      if (!result.ok) setError(result.error);
      else { reset(); router.refresh(); }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this tag.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(tag: TagItem) {
    if (!window.confirm(`Delete “${tag.name}”? It will be removed from all articles.`)) return;
    setBusy(true);
    try {
      await deleteTag(tag.id);
      router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this tag.");
    } finally {
      setBusy(false);
    }
  }

  async function merge(tag: TagItem) {
    const targetId = mergeTarget[tag.id];
    if (!targetId) { setError("Choose a destination tag first."); return; }
    const target = tags.find((item) => item.id === targetId);
    if (!target || !window.confirm(`Merge “${tag.name}” into “${target.name}”?`)) return;
    setBusy(true);
    try {
      const result = await mergeTags(tag.id, target.id);
      if (!result.ok) setError(result.error);
      else router.refresh();
    } catch (mergeError) {
      setError(mergeError instanceof Error ? mergeError.message : "Could not merge these tags.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-organization-layout">
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><span className="section-kicker">Organization</span><h2>{editing ? "Edit tag" : "Create tag"}</h2></div>{editing && <button className="admin-icon-button" type="button" onClick={reset} aria-label="Cancel edit"><X size={15} /></button>}</div>
        <form className="admin-category-form" onSubmit={(event) => void submit(event)}><label className="admin-field-label" htmlFor="tag-name">Tag name</label><input id="tag-name" className="input-control" required maxLength={50} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Data Quality" />{error && <div className="admin-alert" role="alert">{error}</div>}<button type="submit" className="button" disabled={busy}>{editing ? "Save changes" : <><Plus size={15} /> Add tag</>}</button></form>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><span className="section-kicker">Taxonomy</span><h2>Tags <span className="admin-count">{tags.length}</span></h2></div></div>
        {tags.length ? <div className="admin-category-list">{tags.map((tag) => <article className="admin-category-row" key={tag.id}><div className="admin-category-details"><strong>{tag.name}</strong><span>/{tag.slug}</span></div><span className="admin-category-count">{tag.count} {tag.count === 1 ? "article" : "articles"}</span><select className="select-control admin-reassign" aria-label={`Merge ${tag.name} into`} value={mergeTarget[tag.id] ?? ""} onChange={(event) => setMergeTarget((current) => ({ ...current, [tag.id]: event.target.value }))}><option value="">Merge into…</option>{tags.filter((item) => item.id !== tag.id).map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select><button className="admin-icon-button" type="button" onClick={() => { setEditing(tag); setName(tag.name); setError(""); }} aria-label={`Edit ${tag.name}`}><Pencil size={14} /></button><button className="admin-icon-button" type="button" disabled={busy} onClick={() => void merge(tag)} aria-label={`Merge ${tag.name}`}><ArrowRightLeft size={14} /></button><button className="admin-icon-button danger" type="button" disabled={busy} onClick={() => void remove(tag)} aria-label={`Delete ${tag.name}`}><Trash2 size={14} /></button></article>)}</div> : <div className="admin-empty"><strong>No tags yet</strong><p>Tags you add to articles will appear here.</p></div>}
      </section>
    </div>
  );
}
