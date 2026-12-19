"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, Mail, Trash2 } from "lucide-react";
import { deleteSubscriber, updateSubscriberStatus } from "@/app/admin/subscribers/actions";

type SubscriberItem = { id: string; email: string; status: string; createdAt: string; confirmedAt: string | null };

export function AdminSubscriberManager({ subscribers }: { subscribers: SubscriberItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const visible = subscribers.filter((subscriber) =>
    (filter === "ALL" || subscriber.status === filter) && subscriber.email.toLowerCase().includes(query.trim().toLowerCase()));

  async function setStatus(subscriber: SubscriberItem) {
    const status = subscriber.status === "ACTIVE" ? "UNSUBSCRIBED" : "ACTIVE";
    if (!window.confirm(`${status === "ACTIVE" ? "Reactivate" : "Unsubscribe"} ${subscriber.email}?`)) return;
    setBusy(subscriber.id);
    try { await updateSubscriberStatus(subscriber.id, status); router.refresh(); }
    catch (actionError) { setError(actionError instanceof Error ? actionError.message : "Could not update subscriber."); }
    finally { setBusy(""); }
  }

  async function remove(subscriber: SubscriberItem) {
    if (!window.confirm(`Permanently remove ${subscriber.email} from your subscriber records?`)) return;
    setBusy(subscriber.id);
    try { await deleteSubscriber(subscriber.id); router.refresh(); }
    catch (actionError) { setError(actionError instanceof Error ? actionError.message : "Could not remove subscriber."); }
    finally { setBusy(""); }
  }

  return (
    <div className="admin-page">
      <div className="admin-subscriber-toolbar"><label className="admin-search"><Mail size={15} /><input className="input-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search email addresses" aria-label="Search subscribers" /></label><select className="select-control" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter subscribers"><option value="ALL">All statuses</option><option value="ACTIVE">Confirmed</option><option value="PENDING">Pending</option><option value="UNSUBSCRIBED">Unsubscribed</option></select><a className="button button-outline button-small" href="/api/admin/subscribers/export"><Download size={13} /> Export active CSV</a></div>
      {error && <div className="admin-alert" role="alert">{error}</div>}
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Status</th><th>Added</th><th>Confirmed</th><th>Actions</th></tr></thead><tbody>{visible.map((subscriber) => <tr key={subscriber.id}><td>{subscriber.email}</td><td><span className={`admin-status-pill ${subscriber.status.toLowerCase()}`}>{subscriber.status.toLowerCase()}</span></td><td>{new Date(subscriber.createdAt).toLocaleDateString()}</td><td>{subscriber.confirmedAt ? new Date(subscriber.confirmedAt).toLocaleDateString() : "—"}</td><td><div className="admin-row-actions"><button className="button button-outline button-small" type="button" disabled={busy === subscriber.id} onClick={() => void setStatus(subscriber)}>{subscriber.status === "ACTIVE" ? "Unsubscribe" : "Activate"}</button><button className="admin-icon-button danger" type="button" disabled={busy === subscriber.id} onClick={() => void remove(subscriber)} aria-label="Delete subscriber"><Trash2 size={14} /></button></div></td></tr>)}</tbody></table>{!visible.length && <div className="admin-empty"><strong>No subscribers match</strong><p>Confirmed and pending signups will appear here.</p></div>}</div>
    </div>
  );
}
