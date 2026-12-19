"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Grid2X2, ImagePlus, List, Search, Trash2 } from "lucide-react";

type MediaAsset = { id: string; publicId: string; secureUrl: string; format: string; width: number; height: number; bytes: number; altText: string; caption: string; createdAt: string; _count: { posts: number } };

export function AdminMediaManager() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  async function loadAssets() {
    const response = await fetch(`/api/admin/media?q=${encodeURIComponent(query)}`, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Could not load media.");
    setAssets(result);
  }

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const response = await fetch(`/api/admin/media?q=${encodeURIComponent(query)}`, { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Could not load media.");
        if (active) setAssets(result);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load media.");
      }
    }
    void refresh();
    return () => { active = false; };
  }, [query]);

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const fileList = Array.from(files);
    try {
      for (let index = 0; index < fileList.length; index += 1) {
        const file = fileList[index];
        setProgress(0);
        const { uploadMediaFile } = await import("@/lib/cloudinary-client");
        await uploadMediaFile(file, "", "", setProgress);
      }
      setProgress(null);
      await loadAssets();
      setNotice(`${fileList.length} image${fileList.length === 1 ? "" : "s"} uploaded.`);
    } catch (uploadError) {
      setProgress(null);
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function copyUrl(asset: MediaAsset) {
    try {
      await navigator.clipboard.writeText(asset.secureUrl);
      setNotice("Image URL copied.");
    } catch {
      setError("Could not copy the image URL.");
    }
  }

  async function editAlt(asset: MediaAsset) {
    const altText = window.prompt("Describe this image for screen readers:", asset.altText);
    if (altText === null) return;
    const caption = window.prompt("Image caption (optional):", asset.caption);
    if (caption === null) return;
    setBusyId(asset.id);
    try {
      const response = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: asset.id, altText, caption }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update image details.");
      await loadAssets();
      setNotice("Image details saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update image details.");
    } finally {
      setBusyId("");
    }
  }

  async function remove(asset: MediaAsset) {
    if (!window.confirm(`Permanently delete ${asset.publicId} from Cloudinary?`)) return;
    setBusyId(asset.id);
    setError("");
    try {
      const response = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: asset.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not delete image.");
      setAssets((current) => current.filter((item) => item.id !== asset.id));
      setNotice("Image deleted.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete image.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="admin-media-library">
      <div className="admin-media-toolbar">
        <label className="admin-search"><Search size={16} /><input className="input-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search media" aria-label="Search media" /></label>
        <div className="admin-media-view-toggle"><button className={`admin-icon-button${layout === "grid" ? " active" : ""}`} type="button" onClick={() => setLayout("grid")} aria-label="Grid view"><Grid2X2 size={16} /></button><button className={`admin-icon-button${layout === "list" ? " active" : ""}`} type="button" onClick={() => setLayout("list")} aria-label="List view"><List size={16} /></button></div>
        <input ref={fileInput} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => void uploadFiles(event.target.files)} />
        <button className="button" type="button" disabled={progress !== null} onClick={() => fileInput.current?.click()}><ImagePlus size={16} /> Upload images</button>
      </div>
      {progress !== null && <div className="admin-upload-progress" role="status"><span>Uploading image… {progress}%</span><progress max={100} value={progress} /></div>}
      {error && <div className="admin-alert" role="alert">{error}</div>}
      {notice && <div className="admin-notice" role="status"><Check size={14} /> {notice}</div>}
      {assets.length ? <div className={`admin-media-grid${layout === "list" ? " is-list" : ""}`}>{assets.map((asset) => <article className="admin-media-card" key={asset.id}>
        <div className="admin-media-image"><Image src={asset.secureUrl} alt={asset.altText || ""} fill sizes="(max-width: 700px) 50vw, 260px" /></div>
        <div className="admin-media-details"><strong title={asset.publicId}>{asset.publicId.split("/").pop()}</strong><small>{asset.width} × {asset.height} · {(asset.bytes / 1024).toFixed(0)} KB · {asset._count.posts} article uses</small>{asset.altText && <p>{asset.altText}</p>}<div className="admin-media-actions"><button type="button" className="button button-outline button-small" onClick={() => void copyUrl(asset)}><Copy size={12} /> Copy URL</button><button type="button" className="admin-icon-button" disabled={busyId === asset.id} onClick={() => void editAlt(asset)} aria-label="Edit image alt text">Alt</button><button type="button" className="admin-icon-button danger" disabled={busyId === asset.id || asset._count.posts > 0} onClick={() => void remove(asset)} aria-label="Delete unused image"><Trash2 size={14} /></button></div></div>
      </article>)}</div> : <div className="admin-empty"><strong>{query ? "No images match your search" : "Your media library is empty"}</strong><p>Upload an image to use it in an article. JPG, PNG, WebP, and AVIF up to 8 MB are supported.</p></div>}
    </div>
  );
}
