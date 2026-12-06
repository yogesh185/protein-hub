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
  RotateCcw,
  Settings,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "./StoreContext";
import type { Product, ProductVariant, StoreSettings } from "@/lib/types";
import { formatINR } from "@/lib/whatsapp";

type TabId = "overview" | "products" | "categories" | "enquiries" | "settings";

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminDashboardClient() {
  const router = useRouter();
  const {
    products,
    categories,
    brands,
    settings,
    enquiries,
    logoutAdmin,
    upsertProduct,
    deleteProduct,
    upsertCategory,
    upsertBrand,
    updateSettings,
    resetDemoData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(
    null
  );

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

  const activeProductsCount = products.filter((p) => p.published).length;
  const outOfStockCount = products.filter((p) => !p.inStock).length;
  const recentlyUpdated = [...products]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  const handleLogout = () => {
    logoutAdmin();
    router.push("/admin/login");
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

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name || !editingProduct.brandId || !editingProduct.categoryId) {
      return;
    }
    upsertProduct({
      id: editingProduct.id,
      name: editingProduct.name,
      slug: editingProduct.slug?.trim() || slugify(editingProduct.name),
      subtitle: editingProduct.subtitle ?? "",
      description: editingProduct.description ?? "",
      brandId: editingProduct.brandId,
      categoryId: editingProduct.categoryId,
      price: Number(editingProduct.price ?? 0),
      comparePrice: editingProduct.comparePrice,
      images: editingProduct.images ?? ["/images/products/whey-gold.jpg"],
      variants: editingProduct.variants ?? [],
      highlights: editingProduct.highlights ?? [],
      nutritionalInfo: editingProduct.nutritionalInfo ?? [],
      howToUse: editingProduct.howToUse ?? "",
      inStock: editingProduct.inStock ?? true,
      published: editingProduct.published ?? true,
      featured: editingProduct.featured ?? false,
      bestseller: editingProduct.bestseller ?? false,
      recommendedIds: editingProduct.recommendedIds ?? [],
    });
    setEditingProduct(null);
    showToast("Product saved (in-browser demo)");
  };

  const handleQuickToggle = (
    product: Product,
    field: "inStock" | "published" | "featured"
  ) => {
    upsertProduct({
      ...product,
      [field]: !product[field],
    });
    showToast("Updated");
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    upsertCategory({
      id: catForm.id || `cat-${Date.now()}`,
      name: catForm.name.trim(),
      slug: catForm.slug.trim() || slugify(catForm.name),
      description: catForm.description,
      icon: catForm.icon || "package",
      sortOrder: Number(catForm.sortOrder ?? 10),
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
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandForm.name.trim()) return;
    upsertBrand({
      id: brandForm.id || `brand-${Date.now()}`,
      name: brandForm.name.trim(),
      slug: brandForm.slug.trim() || slugify(brandForm.name),
      description: brandForm.description,
      country: brandForm.country,
      featured: brandForm.featured,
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
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(settingsDraft);
    showToast("Store settings updated");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {toast && (
        <div className="fixed bottom-20 lg:bottom-5 right-5 z-50 bg-[#111111] text-[#FACC15] text-sm font-bold px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-[#FACC15] text-[#111111] px-2.5 py-0.5 rounded-full mb-1.5">
            UI Demo Mode (Local State)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
            Protein Hub Admin
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Manage products, stock availability, categories, brands, enquiries,
            and store details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              showToast("Demo data reset to defaults");
            }}
            className="text-xs font-semibold border border-zinc-300 rounded-lg px-3 py-2 hover:border-[#111111] inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
          <Link
            href="/"
            className="text-xs font-semibold border border-zinc-300 rounded-lg px-3 py-2 hover:border-[#111111] inline-flex items-center gap-1.5"
          >
            Storefront <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-[#111111] rounded-lg px-3 py-2 inline-flex items-center gap-1.5"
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
          {
            id: "enquiries",
            label: `Enquiries (${enquiries.length})`,
            icon: MessageCircle,
          },
          { id: "settings", label: "Store Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id as TabId);
                if (t.id === "settings") setSettingsDraft(settings);
              }}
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
                          onClick={() => {
                            if (confirm("Delete this product?")) {
                              deleteProduct(p.id);
                              showToast("Product deleted");
                            }
                          }}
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
                  WhatsApp Enquiry Number
                </label>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      whatsappNumber: e.target.value,
                    })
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
                  value={settingsDraft.phone}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, phone: e.target.value })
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
                  value={settingsDraft.email}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, email: e.target.value })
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
                  value={settingsDraft.openingHours}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      openingHours: e.target.value,
                    })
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
                value={settingsDraft.address}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, address: e.target.value })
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
                value={settingsDraft.mapLink}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, mapLink: e.target.value })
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
                value={settingsDraft.heroHeadline}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    heroHeadline: e.target.value,
                  })
                }
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-6 py-3 rounded-lg"
            >
              Save Settings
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
                  Image Path / URL
                </label>
                <input
                  type="text"
                  value={editingProduct.images?.[0] ?? ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      images: [e.target.value],
                    })
                  }
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
                />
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
                  className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-6 py-2.5 rounded-lg"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
