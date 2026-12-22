import type { Metadata } from "next";
import { LoginPageClient } from "./LoginPageClient";

export const metadata: Metadata = {
  title: "ACCESS:// TERMINAL",
  description: "Command-line developer workspace login.",
  robots: "noindex, nofollow",
};

export default function LoginPage() {
  return <LoginPageClient />;
}
