"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { useStore } from "@/components/StoreContext";

export default function AdminPage() {
  const router = useRouter();
  const { hydrated, isAdminLoggedIn } = useStore();

  useEffect(() => {
    if (hydrated && !isAdminLoggedIn) {
      router.replace("/admin/login");
    }
  }, [hydrated, isAdminLoggedIn, router]);

  if (!hydrated || !isAdminLoggedIn) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-zinc-500">
        Loading Admin Dashboard...
      </div>
    );
  }

  return <AdminDashboardClient />;
}
