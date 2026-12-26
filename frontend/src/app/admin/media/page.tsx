import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export const metadata: Metadata = {
  title: "Media Library — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminMediaPage() {
  return <MediaLibrary />;
}
