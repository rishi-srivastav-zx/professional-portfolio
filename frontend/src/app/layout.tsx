import type { Metadata } from "next";
import { AuthProvider } from "@/api/contexts";
import { AdminShortcutListener, ScriptLoader } from "@/components/shared";
import { PortfolioAiWidget } from "@/components/ai-assistant";
import {
  DEFAULT_OG_IMAGE,
  PORTFOLIO_STYLESHEETS,
  PROFILE,
  SITE_NAME,
  SITE_URL,
} from "@/lib";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s`,
  },
  description: PROFILE.headline,
  keywords: [
    PROFILE.fullName,
    "Software Engineer",
    "Full Stack Developer",
    "React.js",
    "Next.js",
    "Node.js",
    "TypeScript",
    "MongoDB",
    "PostgreSQL",
    "Dehradun",
  ],
  authors: [{ name: PROFILE.fullName, url: SITE_URL }],
  creator: PROFILE.fullName,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: PROFILE.fullName,
    title: SITE_NAME,
    description: PROFILE.headline,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1000,
        height: 1200,
        alt: `${PROFILE.fullName} — ${PROFILE.shortRole}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: PROFILE.headline,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`${PROFILE.fullName} — Engineering Blog RSS Feed`}
          href="/rss.xml"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Phudu:wght@300..900&display=swap"
        />
        {PORTFOLIO_STYLESHEETS.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body className="tw-magic-cursor">
        <AuthProvider>
          <AdminShortcutListener />
          {children}
          <PortfolioAiWidget />
          <ScriptLoader />
        </AuthProvider>
      </body>
    </html>
  );
}
