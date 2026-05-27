"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuthStore } from "@/lib/store";

const PROTECTED_PATHS = ["/dashboard", "/agents", "/chat", "/marketplace", "/settings"];

export default function SharedLayout({ children }: { children: React.ReactNode }) {
  const { token, fetchMe, user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (isProtected && !token) {
      router.replace("/auth/login");
    } else if (token && !user) {
      fetchMe();
    }
  }, [token, user, fetchMe, router, isProtected]);

  if (isProtected && !token) return null;
  if (!isProtected) return <>{children}</>;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-gray-950">{children}</main>
    </div>
  );
}
