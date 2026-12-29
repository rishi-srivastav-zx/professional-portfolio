"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/api/contexts";

export function AdminAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isAdmin, refreshUser } = useAuth();
  const [checking, setChecking] = useState(true);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    if (isAuthenticated) {
      if (!isAdmin) {
        router.replace("/");
        return;
      }
      setChecking(false);
      return;
    }

    void refreshUser().then((user) => {
      if (!user || user.role !== "ADMIN") {
        router.replace("/");
        return;
      }
      setChecking(false);
    });
  }, [isAuthenticated, isAdmin, refreshUser, router]);

  if (checking || !isAuthenticated || !isAdmin) {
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
