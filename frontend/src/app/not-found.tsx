import type { Metadata } from "next";
import Link from "next/link";
import { PROFILE } from "@/lib/profile";

export const metadata: Metadata = {
  title: `Page Not Found — ${PROFILE.fullName}`,
  description: "The page you are looking for could not be found.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "48px 24px",
        background: "#faf9f7",
        color: "#02080d",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 560 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#ff5100",
            marginBottom: 12,
          }}
        >
          404 Error
        </p>
        <h1
          style={{
            fontSize: "clamp(2rem, 5vw, 3.25rem)",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            marginBottom: 16,
          }}
        >
          This page could not be found.
        </h1>
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.6,
            color: "#4b5563",
            marginBottom: 32,
          }}
        >
          The URL may have moved or no longer exists. Explore the portfolio
          pages below.
        </p>
        <nav
          aria-label="Recovery navigation"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "center",
          }}
        >
          <Link
            href="/"
            className="bg-black text-white fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
            style={{ textDecoration: "none" }}
          >
            Home
          </Link>
          <Link
            href="/projects"
            className="border border-dark text-dark fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
            style={{ textDecoration: "none" }}
          >
            Projects
          </Link>
          <Link
            href="/services"
            className="border border-dark text-dark fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
            style={{ textDecoration: "none" }}
          >
            Services
          </Link>
          <Link
            href="/blog"
            className="border border-dark text-dark fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
            style={{ textDecoration: "none" }}
          >
            Blog
          </Link>
        </nav>
      </div>
    </main>
  );
}
