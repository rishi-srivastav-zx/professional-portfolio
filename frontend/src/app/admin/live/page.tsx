import type { Metadata } from "next";
import { LiveContentManager } from "@/components/admin/queue/LiveContentManager";

export const metadata: Metadata = {
  title: "Live Content — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminLiveContentPage() {
  return <LiveContentManager />;
}
