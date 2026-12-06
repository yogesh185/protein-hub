"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_ENQUIRIES,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from "@/lib/seed-data";
import type {
  Brand,
  Category,
  EnquiryRecord,
  Product,
  StoreSettings,
} from "@/lib/types";

interface PersistedStoreState {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  settings: StoreSettings;
  enquiries: EnquiryRecord[];
}

interface StoreContextValue extends PersistedStoreState {
  hydrated: boolean;
  isAdminLoggedIn: boolean;
  loginAdmin: (password?: string) => boolean;
  logoutAdmin: () => void;
  upsertProduct: (
    input: Omit<Product, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => Product;
  deleteProduct: (id: string) => void;
  upsertCategory: (input: Omit<Category, "productCount">) => Category;
  upsertBrand: (input: Omit<Brand, "productCount">) => Brand;
  updateSettings: (partial: Partial<StoreSettings>) => void;
  addEnquiry: (input: Omit<EnquiryRecord, "id" | "createdAt">) => EnquiryRecord;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORE_KEY = "ph_demo_store_v1";
const ADMIN_AUTH_KEY = "ph_demo_admin_v1";

function getInitialState(): PersistedStoreState {
  return {
    products: SEED_PRODUCTS,
    categories: SEED_CATEGORIES,
    brands: SEED_BRANDS,
    settings: SEED_SETTINGS,
    enquiries: SEED_ENQUIRIES,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedStoreState>(getInitialState);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
        setState({
          products: parsed.products ?? SEED_PRODUCTS,
          categories: parsed.categories ?? SEED_CATEGORIES,
          brands: parsed.brands ?? SEED_BRANDS,
          settings: parsed.settings ?? SEED_SETTINGS,
          enquiries: parsed.enquiries ?? SEED_ENQUIRIES,
        });
      }
      if (localStorage.getItem(ADMIN_AUTH_KEY) === "1") {
        setIsAdminLoggedIn(true);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, hydrated]);

  // Enrich categories & brands with live product counts
  const enrichedCategories = useMemo(() => {
    return state.categories
      .map((cat) => ({
        ...cat,
        productCount: state.products.filter(
          (p) => p.published && p.categoryId === cat.id
        ).length,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [state.categories, state.products]);

  const enrichedBrands = useMemo(() => {
    return state.brands.map((brand) => ({
      ...brand,
      productCount: state.products.filter(
        (p) => p.published && p.brandId === brand.id
      ).length,
    }));
  }, [state.brands, state.products]);

  const loginAdmin = (password?: string) => {
    if (password !== undefined && password !== "" && password !== "ProteinHub@2026") {
      return false;
    }
    setIsAdminLoggedIn(true);
    try {
      localStorage.setItem(ADMIN_AUTH_KEY, "1");
    } catch {}
    return true;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    try {
      localStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {}
  };

  const upsertProduct = (
    input: Omit<Product, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ): Product => {
    const now = new Date().toISOString();
    const id = input.id?.trim() || `prod-${Date.now()}`;
    const brand = state.brands.find((b) => b.id === input.brandId);
    const category = state.categories.find((c) => c.id === input.categoryId);

    const existing = state.products.find((p) => p.id === id);
    const saved: Product = {
      ...input,
      id,
      brandName: brand?.name ?? input.brandName ?? "",
      brandSlug: brand?.slug ?? input.brandSlug ?? "",
      categoryName: category?.name ?? input.categoryName ?? "",
      categorySlug: category?.slug ?? input.categorySlug ?? "",
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    setState((prev) => ({
      ...prev,
      products: existing
        ? prev.products.map((p) => (p.id === id ? saved : p))
        : [saved, ...prev.products],
    }));

    return saved;
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  };

  const upsertCategory = (input: Omit<Category, "productCount">): Category => {
    setState((prev) => {
      const exists = prev.categories.some((c) => c.id === input.id);
      return {
        ...prev,
        categories: exists
          ? prev.categories.map((c) => (c.id === input.id ? input : c))
          : [...prev.categories, input],
      };
    });
    return input;
  };

  const upsertBrand = (input: Omit<Brand, "productCount">): Brand => {
    setState((prev) => {
      const exists = prev.brands.some((b) => b.id === input.id);
      return {
        ...prev,
        brands: exists
          ? prev.brands.map((b) => (b.id === input.id ? input : b))
          : [...prev.brands, input],
      };
    });
    return input;
  };

  const updateSettings = (partial: Partial<StoreSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  };

  const addEnquiry = (
    input: Omit<EnquiryRecord, "id" | "createdAt">
  ): EnquiryRecord => {
    const record: EnquiryRecord = {
      ...input,
      id: `enq-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      enquiries: [record, ...prev.enquiries],
    }));
    return record;
  };

  const resetDemoData = () => {
    const fresh = getInitialState();
    setState(fresh);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
    } catch {}
  };

  return (
    <StoreContext.Provider
      value={{
        products: state.products,
        categories: enrichedCategories,
        brands: enrichedBrands,
        settings: state.settings,
        enquiries: state.enquiries,
        hydrated,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        upsertProduct,
        deleteProduct,
        upsertCategory,
        upsertBrand,
        updateSettings,
        addEnquiry,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
