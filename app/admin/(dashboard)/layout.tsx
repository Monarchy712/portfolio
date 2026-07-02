import { requireSession } from "@/server/auth/session";
import { AdminShell } from "@/features/admin/components/admin-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireSession();
  return <AdminShell>{children}</AdminShell>;
}
