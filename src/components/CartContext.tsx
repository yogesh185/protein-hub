"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { CartItem, EnquiryCustomerDetails } from "@/lib/types";

interface CartContextValue {
  items: CartItem[];
  details: EnquiryCustomerDetails;
  hydrated: boolean;
  totalItems: number;
  subtotal: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  setDetails: (details: EnquiryCustomerDetails) => void;
}

const DEFAULT_DETAILS: EnquiryCustomerDetails = {
  fullName: "",
  phone: "",
  city: "Bhopal",
  areaOrPin: "",
  deliveryType: "bhopal-local",
  address: "",
  notes: "",
};

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "ph_cart_v1";
const DETAILS_STORAGE_KEY = "ph_enquiry_details_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [details, setDetailsState] = useState<EnquiryCustomerDetails>(DEFAULT_DETAILS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setItems(JSON.parse(savedCart) as CartItem[]);
      }
      const savedDetails = localStorage.getItem(DETAILS_STORAGE_KEY);
      if (savedDetails) {
        setDetailsState({ ...DEFAULT_DETAILS, ...(JSON.parse(savedDetails) as Partial<EnquiryCustomerDetails>) });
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
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const setDetails = (next: EnquiryCustomerDetails) => {
    setDetailsState(next);
    try {
      localStorage.setItem(DETAILS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      const existing = prev.find(
        (p) => p.productId === item.productId && p.variantId === item.variantId
      );
      if (existing) {
        return prev.map((p) =>
          p.productId === item.productId && p.variantId === item.variantId
            ? { ...p, quantity: p.quantity + item.quantity }
            : p
        );
      }
      return [...prev, item];
    });
  };

  const updateQuantity = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, variantId);
      return;
    }
    setItems((prev) =>
      prev.map((p) =>
        p.productId === productId && p.variantId === variantId
          ? { ...p, quantity }
          : p
      )
    );
  };

  const removeItem = (productId: string, variantId: string) => {
    setItems((prev) =>
      prev.filter((p) => !(p.productId === productId && p.variantId === variantId))
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        details,
        hydrated,
        totalItems,
        subtotal,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        setDetails,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
