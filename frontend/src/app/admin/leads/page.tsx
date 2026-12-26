import type { Metadata } from "next";
import { FormLeadsManager } from "@/components/admin/FormLeadsManager";

export const metadata: Metadata = {
  title: "Form Leads — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminFormLeadsPage() {
  return <FormLeadsManager />;
}
