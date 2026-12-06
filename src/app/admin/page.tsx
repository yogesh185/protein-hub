import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getBrands,
  getCategories,
  getEnquiries,
  getProducts,
  getStoreSettings,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/admin/login");
  }

  const products = getProducts({ includeUnpublished: true });
  const categories = getCategories();
  const brands = getBrands();
  const settings = getStoreSettings();
  const enquiries = getEnquiries();

  return (
    <AdminDashboardClient
      initialProducts={products}
      initialCategories={categories}
      initialBrands={brands}
      initialSettings={settings}
      initialEnquiries={enquiries}
    />
  );
}
