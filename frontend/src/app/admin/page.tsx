import type { Metadata } from "next";
import { OverviewView } from "@/components/admin/OverviewView";

export const metadata: Metadata = {
  title: "Overview — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminOverviewPage() {
  return <OverviewView />;
}
