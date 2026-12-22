import type { Metadata } from "next";
import { AuthProvider } from "@/api/contexts";
import { AdminShortcutListener, ScriptLoader } from "@/components/shared";
import { PORTFOLIO_STYLESHEETS, PROFILE } from "@/lib";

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
  icons: {
    icon: "/assets/images/logo/logo.png",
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
        {PORTFOLIO_STYLESHEETS.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body className="tw-magic-cursor">
        <AuthProvider>
          <AdminShortcutListener />
          {children}
          <ScriptLoader />
        </AuthProvider>
      </body>
    </html>
  );
}
