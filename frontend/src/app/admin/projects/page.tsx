import type { Metadata } from "next";
import { ProjectsManager } from "@/components/admin/ProjectsManager";

export const metadata: Metadata = {
  title: "Projects — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminProjectsPage() {
  return <ProjectsManager />;
}
