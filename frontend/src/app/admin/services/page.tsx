import type { Metadata } from "next";
import { ServicesManager } from "@/components/admin/ServicesManager";

export const metadata: Metadata = {
  title: "Services — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminServicesPage() {
  return <ServicesManager />;
}
