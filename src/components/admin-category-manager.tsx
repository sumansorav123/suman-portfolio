"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { deleteCategory, saveCategory } from "@/app/admin/categories/actions";

type Category = { id: string; name: string; slug: string; description: string; icon: string | null; accentColor: string | null; count: number };

export function AdminCategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [accentColor, setAccentColor] = useState("#6366f1");
  const [replacement, setReplacement] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function startEdit(category: Category) {
    setEditing(category);
    setName(category.name);
    setDescription(category.description);
    setIcon(category.icon ?? "");
    setAccentColor(category.accentColor ?? "#6366f1");
    setError("");
  }

  function reset() {
    setEditing(null);
    setName("");
    setDescription("");
    setIcon("");
    setAccentColor("#6366f1");
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await saveCategory({ id: editing?.id, name, description, icon, accentColor });
      if (!result.ok) setError(result.error);
      else { reset(); router.refresh(); }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this category.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(category: Category) {
    if (!window.confirm(`Remove “${category.name}”? Articles will be reassigned to the selected category.`)) return;
    setBusy(true);
    try {
      const result = await deleteCategory(category.id, replacement[category.id] || null);
      if (!result.ok) setError(result.error);
      else router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not remove this category.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-organization-layout">
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><span className="section-kicker">Organization</span><h2>{editing ? "Edit category" : "Create category"}</h2></div>{editing && <button className="admin-icon-button" type="button" aria-label="Cancel edit" onClick={reset}><X size={16} /></button>}</div>
        <form className="admin-category-form" onSubmit={(event) => void submit(event)}>
          <label className="admin-field-label" htmlFor="category-name">Name</label><input id="category-name" className="input-control" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
          <label className="admin-field-label" htmlFor="category-description">Description</label><textarea id="category-description" className="input-control admin-field-textarea" maxLength={300} value={description} onChange={(event) => setDescription(event.target.value)} />
          <div className="admin-category-pair"><label><span className="admin-field-label">Icon (optional)</span><input className="input-control" value={icon} maxLength={40} onChange={(event) => setIcon(event.target.value)} placeholder="database" /></label><label><span className="admin-field-label">Accent color</span><input className="input-control" type="color" value={accentColor} onChange={(event) => setAccentColor(event.target.value)} /></label></div>
          {error && <div className="admin-alert" role="alert">{error}</div>}
          <button className="button" type="submit" disabled={busy}>{editing ? "Save changes" : <><Plus size={15} /> Add category</>}</button>
        </form>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><span className="section-kicker">Taxonomy</span><h2>Categories <span className="admin-count">{categories.length}</span></h2></div></div>
        {categories.length ? <div className="admin-category-list">{categories.map((category) => <article className="admin-category-row" key={category.id}>
          <span className="admin-category-color" style={{ backgroundColor: category.accentColor ?? "var(--accent)" }} />
          <div className="admin-category-details"><strong>{category.name}</strong><span>/{category.slug}</span>{category.description && <small>{category.description}</small>}</div>
          <span className="admin-category-count">{category.count} {category.count === 1 ? "article" : "articles"}</span>
          {category.count > 0 && <select className="select-control admin-reassign" aria-label={`Reassign ${category.name} articles to`} value={replacement[category.id] ?? ""} onChange={(event) => setReplacement((current) => ({ ...current, [category.id]: event.target.value }))}><option value="">Reassign to…</option>{categories.filter((item) => item.id !== category.id).map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select>}
          <button type="button" className="admin-icon-button" onClick={() => startEdit(category)} aria-label={`Edit ${category.name}`}><Pencil size={14} /></button>
          <button type="button" className="admin-icon-button danger" disabled={busy} onClick={() => void remove(category)} aria-label={`Delete ${category.name}`}><Trash2 size={14} /></button>
        </article>)}</div> : <div className="admin-empty"><strong>No categories yet</strong><p>Create a category to organize articles.</p></div>}
      </section>
    </div>
  );
}
