import type { Metadata } from "next";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";

export const metadata: Metadata = {
  title: "Testimonials — CMS Studio",
  robots: "noindex, nofollow",
};

export default function AdminTestimonialsPage() {
  return <TestimonialsManager />;
}
