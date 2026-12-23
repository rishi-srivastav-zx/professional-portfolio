"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/api/contexts";

export function AdminAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, refreshUser } = useAuth();
  const [checking, setChecking] = useState(true);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    if (isAuthenticated) {
      setChecking(false);
      return;
    }

    void refreshUser().then((user) => {
      if (!user) {
        router.replace("/");
        return;
      }
      setChecking(false);
    });
  }, [isAuthenticated, refreshUser, router]);

  if (checking || !isAuthenticated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f6f5f2",
          color: "#5c5a54",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
          fontSize: 13.5,
        }}
      >
        Verifying admin session…
      </div>
    );
  }

  return <>{children}</>;
}
