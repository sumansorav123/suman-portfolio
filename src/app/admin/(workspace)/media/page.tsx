import { requireAdmin } from "@/lib/admin-auth";
import { AdminMediaManager } from "@/components/admin-media-manager";

export default async function AdminMediaPage() {
  await requireAdmin();
  return (
    <div className="admin-page">
      <header className="admin-page-heading"><div><span className="section-kicker">Organization</span><h1>Media library</h1><p>Store optimized article imagery in your Cloudinary account.</p></div></header>
      <AdminMediaManager />
    </div>
  );
}
