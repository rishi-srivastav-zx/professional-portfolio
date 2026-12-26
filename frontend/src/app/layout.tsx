import type { Metadata } from "next";
import { AuthProvider } from "@/api/contexts";
import { AdminShortcutListener, ScriptLoader } from "@/components/shared";
import { PortfolioAiWidget } from "@/components/ai-assistant";
import { PORTFOLIO_STYLESHEETS, PROFILE } from "@/lib";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: `${PROFILE.fullName} - ${PROFILE.shortRole}`,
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
    "Dehradun",
  ],
  robots: "INDEX,FOLLOW",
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
