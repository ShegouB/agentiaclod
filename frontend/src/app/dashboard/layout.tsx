"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuthStore } from "@/lib/store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { token, fetchMe, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      router.replace("/auth/login");
    } else if (!user) {
      fetchMe();
    }
  }, [token, user, fetchMe, router]);

  if (!token) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-gray-950">{children}</main>
    </div>
  );
}
