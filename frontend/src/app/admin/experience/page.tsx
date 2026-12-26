import type { Metadata } from "next";
import { ExperienceManager } from "@/components/admin/ExperienceManager";

export const metadata: Metadata = {
  title: "Experience — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminExperiencePage() {
  return <ExperienceManager />;
}
