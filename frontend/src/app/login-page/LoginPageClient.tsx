"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LOGIN_SHORTCUT_FLAG } from "@/components/shared/AdminShortcutListener";
import TerminalApp from "./terminal/src/App";
import "./terminal-login.css";

export function LoginPageClient() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let unlocked = false;
    try {
      unlocked = sessionStorage.getItem(LOGIN_SHORTCUT_FLAG) === "1";
    } catch {
      unlocked = false;
    }

    if (!unlocked) {
      router.replace("/");
      return;
    }

    setAllowed(true);
  }, [router]);

  if (!allowed) {
    return null;
  }

  return (
    <div className="tl-page-shell">
      <TerminalApp />
    </div>
  );
}
