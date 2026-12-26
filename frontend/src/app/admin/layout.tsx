import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminAuthGate, AdminShell } from "@/components/admin";
import { CmsProvider } from "@/lib/cms";

export const metadata: Metadata = {
  title: "CMS Studio — Rishi Portfolio",
  description: "Content management dashboard for Rishi Portfolio.",
  robots: "noindex, nofollow",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAuthGate>
      <CmsProvider>
        <AdminShell>{children}</AdminShell>
      </CmsProvider>
    </AdminAuthGate>
  );
}
