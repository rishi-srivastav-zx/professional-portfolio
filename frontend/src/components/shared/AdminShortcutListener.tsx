"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export const LOGIN_SHORTCUT_FLAG = "login_page_unlocked";

export function AdminShortcutListener() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        !event.ctrlKey ||
        !event.shiftKey ||
        event.altKey ||
        event.metaKey ||
        (event.code !== "KeyA" && event.key.toLowerCase() !== "a")
      ) {
        return;
      }

      // Allow shortcut even if focus isn't in a text field, but skip form inputs
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      try {
        sessionStorage.setItem(LOGIN_SHORTCUT_FLAG, "1");
      } catch {
        // Ignore storage errors in restricted browsing modes
      }

      if (pathname !== "/login-page") {
        router.push("/login-page");
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [pathname, router]);

  return null;
}
