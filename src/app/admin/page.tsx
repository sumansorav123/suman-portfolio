import { redirect } from "next/navigation";
import { isAdminSession } from "@/lib/admin-auth";

export default async function AdminHome() {
  redirect((await isAdminSession()) ? "/admin/dashboard" : "/admin/login");
}
