import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NotificationsPageClient } from "@/components/admin/NotificationsPageClient";
import { getAdminSession } from "@/lib/adminAuth";

export const metadata: Metadata = {
  title: "Notifications · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return <NotificationsPageClient userEmail={session.email} />;
}
