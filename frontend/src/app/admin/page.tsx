import type { Metadata } from "next";
import { AdminAuthGate, AdminShell } from "@/components/admin";
import { CmsProvider } from "@/lib/cms";

export const metadata: Metadata = {
  title: "CMS Studio — Rishi Portfolio",
  description: "Content management dashboard for Rishi Portfolio.",
  robots: "noindex, nofollow",
};

export default function AdminPage() {
  return (
    <AdminAuthGate>
      <CmsProvider>
        <AdminShell />
      </CmsProvider>
    </AdminAuthGate>
  );
}
