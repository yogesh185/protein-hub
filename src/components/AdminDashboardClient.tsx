"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Check,
  ExternalLink,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Settings,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  Brand,
  Category,
  EnquiryRecord,
  Product,
  ProductVariant,
  StoreSettings,
} from "@/lib/types";
import { formatINR } from "@/lib/whatsapp";

type TabId = "overview" | "products" | "categories" | "enquiries" | "settings";

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminDashboardClient({
  initialProducts,
  initialCategories,
  initialBrands,
  initialSettings,
  initialEnquiries,
}: {
  initialProducts: Product[];
  initialCategories: Category[];
  initialBrands: Brand[];
  initialSettings: StoreSettings;
  initialEnquiries: EnquiryRecord[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [brands, setBrands] = useState<Brand[]>(initialBrands);
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [enquiries] = useState<EnquiryRecord[]>(initialEnquiries);

  const [toast, setToast] = useState<string>("");
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  // Product Editor Modal state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(
    null
  );
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category & Brand forms
  const [catForm, setCatForm] = useState({
    id: "",
    name: "",
    slug: "",
    description: "",
    icon: "package",
    sortOrder: 10,
  });
  const [brandForm, setBrandForm] = useState({
    id: "",
    name: "",
    slug: "",
    description: "",
    country: "India",
    featured: true,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const activeProductsCount = products.filter((p) => p.published).length;
  const outOfStockCount = products.filter((p) => !p.inStock).length;
  const recentlyUpdated = [...products]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  const openNewProduct = () => {
    setEditingProduct({
      name: "",
      slug: "",
      subtitle: "",
      description: "",
      brandId: brands[0]?.id ?? "",
      categoryId: categories[0]?.id ?? "",
      price: 1999,
      comparePrice: 2499,
      images: ["/images/products/whey-gold.jpg"],
      variants: [
        {
          id: `v-${Date.now()}`,
          size: "1 kg",
          flavour: "Chocolate",
          price: 1999,
          comparePrice: 2499,
          inStock: true,
        },
      ],
      highlights: [
        { label: "Protein/Serving", value: "24 g" },
        { label: "Servings", value: "30" },
      ],
      nutritionalInfo: [],
      howToUse: "",
      inStock: true,
      published: true,
      featured: false,
      bestseller: false,
      recommendedIds: [],
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) {
        setEditingProduct({
          ...editingProduct,
          images: [data.url, ...(editingProduct.images ?? []).filter(Boolean)],
        });
        showToast("Image uploaded");
      } else {
        showToast(data.error || "Upload failed");
      }
    } catch {
      showToast("Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const payload = {
        ...editingProduct,
        slug: editingProduct.slug?.trim() || slugify(editingProduct.name ?? ""),
      };
      const isEdit = Boolean(editingProduct.id);
      const res = await fetch(
        isEdit
          ? `/api/admin/products/${editingProduct.id}`
          : "/api/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        showToast(data.error || "Failed to save product");
        setSavingProduct(false);
        return;
      }

      setProducts((prev) => {
        const exists = prev.some((p) => p.id === data.product!.id);
        if (exists) {
          return prev.map((p) => (p.id === data.product!.id ? data.product! : p));
        }
        return [data.product!, ...prev];
      });
      setEditingProduct(null);
      showToast("Product saved");
    } catch {
      showToast("Error saving product");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickToggle = async (
    product: Product,
    field: "inStock" | "published" | "featured"
  ) => {
    const updated = { ...product, [field]: !product[field] };
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      const data = (await res.json()) as { product: Product };
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      showToast("Updated");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product deleted");
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...catForm,
        slug: catForm.slug || slugify(catForm.name),
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { category: Category };
      setCategories((prev) => {
        const idx = prev.findIndex((c) => c.id === data.category.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = data.category;
          return next;
        }
        return [...prev, data.category];
      });
      setCatForm({
        id: "",
        name: "",
        slug: "",
        description: "",
        icon: "package",
        sortOrder: 10,
      });
      showToast("Category saved");
    }
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...brandForm,
        slug: brandForm.slug || slugify(brandForm.name),
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { brand: Brand };
      setBrands((prev) => {
        const idx = prev.findIndex((b) => b.id === data.brand.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = data.brand;
          return next;
        }
        return [...prev, data.brand];
      });
      setBrandForm({
        id: "",
        name: "",
        slug: "",
        description: "",
        country: "India",
        featured: true,
      });
      showToast("Brand saved");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSavingSettings(false);
    if (res.ok) {
      showToast("Store settings updated");
    } else {
      showToast("Failed to update settings");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#111111] text-[#FACC15] text-sm font-bold px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
            Protein Hub Admin
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Manage products, stock availability, categories, brands, and store
            details.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-semibold border border-zinc-300 rounded-lg px-3.5 py-2 hover:border-[#111111] inline-flex items-center gap-1.5"
          >
            View Storefront <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-[#111111] rounded-lg px-3.5 py-2 inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 py-5 border-b border-zinc-200">
        {[
          { id: "overview", label: "Overview", icon: Package },
          { id: "products", label: `Products (${products.length})`, icon: Package },
          { id: "categories", label: "Categories & Brands", icon: Tag },
          { id: "enquiries", label: `Enquiries (${enquiries.length})`, icon: MessageCircle },
          { id: "settings", label: "Store Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as TabId)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                activeTab === t.id
                  ? "bg-[#111111] text-[#FACC15]"
                  : "bg-[#F8F8FA] text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: Overview */}
      {activeTab === "overview" && (
        <div className="py-6 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-zinc-200 rounded-xl p-5">
              <div className="text-xs font-bold uppercase text-zinc-500">
                Total Products
              </div>
              <div className="text-3xl font-extrabold text-[#111111] mt-2">
                {products.length}
              </div>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-5">
              <div className="text-xs font-bold uppercase text-zinc-500">
                Active (Published)
              </div>
              <div className="text-3xl font-extrabold text-emerald-600 mt-2">
                {activeProductsCount}
              </div>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-5">
              <div className="text-xs font-bold uppercase text-zinc-500">
                Out of Stock
              </div>
              <div className="text-3xl font-extrabold text-red-600 mt-2">
                {outOfStockCount}
              </div>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-5">
              <div className="text-xs font-bold uppercase text-zinc-500">
                WhatsApp Enquiries
              </div>
              <div className="text-3xl font-extrabold text-[#111111] mt-2">
                {enquiries.length}
              </div>
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-[#111111]">
                Recently Updated Products
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className="text-xs font-bold text-[#111111] underline"
              >
                Manage All Products
              </button>
            </div>
            <div className="divide-y divide-zinc-200">
              {recentlyUpdated.map((p) => (
                <div
                  key={p.id}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <span className="font-bold text-[#111111]">{p.name}</span>
                    <span className="text-xs text-zinc-500 ml-2">
                      {p.brandName} · {p.categoryName}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{formatINR(p.price)}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        p.inStock
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {p.inStock ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Products */}
      {activeTab === "products" && (
        <div className="py-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#111111]">
              Product Catalogue
            </h2>
            <button
              type="button"
              onClick={openNewProduct}
              className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>

          <div className="bg-white border border-zinc-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F8FA] text-xs uppercase text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0] || "/images/products/whey-gold.jpg"}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-contain bg-[#F4F4F5] p-1"
                        />
                        <div>
                          <div className="font-bold text-[#111111]">{p.name}</div>
                          <div className="text-xs text-zinc-500">
                            {p.brandName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{p.categoryName}</td>
                    <td className="px-4 py-3 font-bold">{formatINR(p.price)}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(p, "inStock")}
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          p.inStock
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {p.inStock ? "In Stock" : "Out of Stock"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(p, "published")}
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          p.published
                            ? "bg-zinc-900 text-white"
                            : "bg-zinc-200 text-zinc-600"
                        }`}
                      >
                        {p.published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(p, "featured")}
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          p.featured
                            ? "bg-[#FACC15] text-[#111111]"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {p.featured ? "Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          className="p-1.5 text-zinc-500 hover:text-[#111111]"
                          title="Preview"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          className="p-1.5 text-zinc-500 hover:text-[#111111]"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-zinc-400 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Categories & Brands */}
      {activeTab === "categories" && (
        <div className="py-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Categories */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-[#111111]">
              Categories
            </h2>
            <form onSubmit={handleSaveCategory} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={catForm.name}
                  onChange={(e) =>
                    setCatForm({ ...catForm, name: e.target.value })
                  }
                  className="border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Slug (auto if blank)"
                  value={catForm.slug}
                  onChange={(e) =>
                    setCatForm({ ...catForm, slug: e.target.value })
                  }
                  className="border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Short description"
                value={catForm.description}
                onChange={(e) =>
                  setCatForm({ ...catForm, description: e.target.value })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-xs px-4 py-2.5 rounded-lg"
              >
                {catForm.id ? "Update Category" : "Add Category"}
              </button>
            </form>

            <div className="divide-y divide-zinc-200 pt-2">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-bold">{c.name}</span>
                    <span className="text-xs text-zinc-400 ml-2">/{c.slug}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCatForm({
                        id: c.id,
                        name: c.name,
                        slug: c.slug,
                        description: c.description,
                        icon: c.icon,
                        sortOrder: c.sortOrder,
                      })
                    }
                    className="text-xs font-semibold text-zinc-600 hover:text-[#111111]"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-[#111111]">Brands</h2>
            <form onSubmit={handleSaveBrand} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Brand Name"
                  value={brandForm.name}
                  onChange={(e) =>
                    setBrandForm({ ...brandForm, name: e.target.value })
                  }
                  className="border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Country (e.g. USA, India)"
                  value={brandForm.country}
                  onChange={(e) =>
                    setBrandForm({ ...brandForm, country: e.target.value })
                  }
                  className="border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Short description"
                value={brandForm.description}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, description: e.target.value })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-xs px-4 py-2.5 rounded-lg"
              >
                {brandForm.id ? "Update Brand" : "Add Brand"}
              </button>
            </form>

            <div className="divide-y divide-zinc-200 pt-2">
              {brands.map((b) => (
                <div
                  key={b.id}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-bold">{b.name}</span>
                    <span className="text-xs text-zinc-400 ml-2">
                      {b.country}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBrandForm({
                        id: b.id,
                        name: b.name,
                        slug: b.slug,
                        description: b.description,
                        country: b.country,
                        featured: b.featured,
                      })
                    }
                    className="text-xs font-semibold text-zinc-600 hover:text-[#111111]"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Enquiries */}
      {activeTab === "enquiries" && (
        <div className="py-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#111111]">
            Customer WhatsApp Enquiries
          </h2>
          {enquiries.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center text-sm text-zinc-500">
              No enquiries logged yet. Enquiries appear here when customers
              submit their cart to WhatsApp.
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8F8FA] text-xs uppercase text-zinc-500 border-b border-zinc-200">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">City / Delivery</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Subtotal</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {enquiries.map((enq) => (
                    <tr key={enq.id}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#111111]">
                          {enq.customerName}
                        </div>
                        <div className="text-xs text-zinc-500">{enq.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600">
                        <div>{enq.city}</div>
                        <div className="text-zinc-400">{enq.deliveryType}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700 max-w-xs">
                        {enq.itemsSummary}
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {formatINR(enq.subtotal)}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {new Date(enq.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: Store Settings */}
      {activeTab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="py-6 max-w-3xl space-y-5"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#111111]">
              Store &amp; WhatsApp Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  WhatsApp Enquiry Number (with country code)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  Display Phone
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings({ ...settings, phone: e.target.value })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) =>
                    setSettings({ ...settings, email: e.target.value })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  Opening Hours
                </label>
                <input
                  type="text"
                  value={settings.openingHours}
                  onChange={(e) =>
                    setSettings({ ...settings, openingHours: e.target.value })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                Store Address
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) =>
                  setSettings({ ...settings, address: e.target.value })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                Google Maps Link
              </label>
              <input
                type="url"
                value={settings.mapLink}
                onChange={(e) =>
                  setSettings({ ...settings, mapLink: e.target.value })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                Delivery Information
              </label>
              <textarea
                rows={2}
                value={settings.deliveryInfo}
                onChange={(e) =>
                  setSettings({ ...settings, deliveryInfo: e.target.value })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                Hero Headline
              </label>
              <input
                type="text"
                value={settings.heroHeadline}
                onChange={(e) =>
                  setSettings({ ...settings, heroHeadline: e.target.value })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                Hero Subheadline
              </label>
              <textarea
                rows={2}
                value={settings.heroSubheadline}
                onChange={(e) =>
                  setSettings({ ...settings, heroSubheadline: e.target.value })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-6 py-3 rounded-lg"
            >
              {savingSettings ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}

      {/* Product Add/Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 relative">
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-[#111111]"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-extrabold text-[#111111]">
              {editingProduct.id ? "Edit Product" : "Add New Product"}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: e.target.value,
                      })
                    }
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                    Slug (URL)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.slug ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        slug: e.target.value,
                      })
                    }
                    placeholder="auto-generated-from-name"
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                    Brand *
                  </label>
                  <select
                    value={editingProduct.brandId ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        brandId: e.target.value,
                      })
                    }
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                    Category *
                  </label>
                  <select
                    value={editingProduct.categoryId ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        categoryId: e.target.value,
                      })
                    }
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                    Comparison MRP (₹)
                  </label>
                  <input
                    type="number"
                    value={editingProduct.comparePrice ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        comparePrice: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={editingProduct.subtitle ?? ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      subtitle: e.target.value,
                    })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingProduct.description ?? ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  How to Use
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.howToUse ?? ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      howToUse: e.target.value,
                    })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              {/* Image Upload & URL */}
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1">
                  Primary Product Image
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={editingProduct.images?.[0] ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        images: [e.target.value],
                      })
                    }
                    className="flex-1 border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <label className="cursor-pointer bg-zinc-100 hover:bg-zinc-200 text-[#111111] font-semibold text-xs px-3 py-2.5 rounded-lg inline-flex items-center gap-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Variants */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase text-zinc-600">
                    Variants (Size / Flavour / Price)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: [
                          ...(editingProduct.variants ?? []),
                          {
                            id: `v-${Date.now()}`,
                            size: "1 kg",
                            flavour: "Chocolate",
                            price: editingProduct.price ?? 1999,
                            inStock: true,
                          },
                        ],
                      })
                    }
                    className="text-xs font-bold text-[#111111] underline"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="space-y-2">
                  {(editingProduct.variants ?? []).map(
                    (v: ProductVariant, idx: number) => (
                      <div key={v.id} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={v.size}
                          placeholder="Size"
                          onChange={(e) => {
                            const next = [...(editingProduct.variants ?? [])];
                            next[idx] = { ...v, size: e.target.value };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="col-span-3 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={v.flavour}
                          placeholder="Flavour"
                          onChange={(e) => {
                            const next = [...(editingProduct.variants ?? [])];
                            next[idx] = { ...v, flavour: e.target.value };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="col-span-4 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          value={v.price}
                          placeholder="Price"
                          onChange={(e) => {
                            const next = [...(editingProduct.variants ?? [])];
                            next[idx] = { ...v, price: Number(e.target.value) };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="col-span-3 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = (editingProduct.variants ?? []).filter(
                              (_, i) => i !== idx
                            );
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="col-span-2 text-xs text-red-600 font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 pt-2">
                {[
                  { key: "published", label: "Published" },
                  { key: "inStock", label: "In Stock" },
                  { key: "featured", label: "Featured" },
                  { key: "bestseller", label: "Bestseller Badge" },
                ].map((f) => (
                  <label
                    key={f.key}
                    className="inline-flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(
                        editingProduct[f.key as keyof typeof editingProduct]
                      )}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          [f.key]: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#FACC15]"
                    />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 text-sm font-semibold text-zinc-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-6 py-2.5 rounded-lg"
                >
                  {savingProduct ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
