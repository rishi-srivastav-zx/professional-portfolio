import type { Metadata } from "next";
import { QueueManager } from "@/components/admin/queue/QueueManager";

export const metadata: Metadata = {
  title: "Content Queue — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminQueuePage() {
  return <QueueManager />;
}
