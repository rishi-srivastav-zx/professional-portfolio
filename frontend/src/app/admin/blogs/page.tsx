import type { Metadata } from "next";
import { BlogsManager } from "@/components/admin/blog/BlogsManager";

export const metadata: Metadata = {
  title: "Blogs — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminBlogsPage() {
  return <BlogsManager />;
}
