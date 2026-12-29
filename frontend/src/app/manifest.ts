import type { MetadataRoute } from "next";
import { PROFILE } from "@/lib/profile";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${PROFILE.fullName} — ${PROFILE.shortRole}`,
    short_name: "Rishi Codeworks",
    description: PROFILE.headline,
    start_url: "/",
    display: "standalone",
    background_color: "#fdf9ee",
    theme_color: "#15193d",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
