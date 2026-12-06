"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronUp, Layers, Shield, User, X } from "lucide-react";

const USER_PAGES = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
  { href: "/brands/optimum-nutrition", label: "Brand Products (ON)" },
  { href: "/products/gold-standard-whey", label: "Product Details" },
  { href: "/cart", label: "1. Enquiry Cart" },
  { href: "/enquiry/details", label: "2. Delivery Details" },
  { href: "/enquiry/summary", label: "3. Enquiry Summary" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const ADMIN_PAGES = [
  { href: "/admin/login", label: "Admin Login" },
  { href: "/admin", label: "Admin Dashboard" },
];

export function DemoPageSwitcher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const allPages = [...USER_PAGES, ...ADMIN_PAGES];
  const current =
    allPages.find((p) => p.href === pathname)?.label ?? pathname;

  return (
    <div className="fixed bottom-16 lg:bottom-4 right-4 z-50">
      {open ? (
        <div className="w-72 bg-[#111111] text-white border border-white/15 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-4 py-3 bg-[#18181B] border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#FACC15]" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Demo Page Switcher
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 text-zinc-400 hover:text-white"
              aria-label="Close page switcher"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 max-h-[65vh] overflow-y-auto space-y-3">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-2 mb-1.5">
                <User className="w-3 h-3 text-[#FACC15]" />
                User Storefront ({USER_PAGES.length} pages)
              </div>
              <div className="grid grid-cols-1 gap-1">
                {USER_PAGES.map((page) => {
                  const active = pathname === page.href;
                  return (
                    <Link
                      key={page.href}
                      href={page.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#FACC15] text-[#111111] font-bold"
                          : "text-zinc-300 hover:bg-white/10"
                      }`}
                    >
                      <span>{page.label}</span>
                      <span
                        className={`text-[10px] ${
                          active ? "text-[#111111]/70" : "text-zinc-500"
                        }`}
                      >
                        {page.href}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/10 pt-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-2 mb-1.5">
                <Shield className="w-3 h-3 text-[#FACC15]" />
                Admin Panel ({ADMIN_PAGES.length} pages)
              </div>
              <div className="grid grid-cols-1 gap-1">
                {ADMIN_PAGES.map((page) => {
                  const active = pathname === page.href;
                  return (
                    <Link
                      key={page.href}
                      href={page.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#FACC15] text-[#111111] font-bold"
                          : "text-zinc-300 hover:bg-white/10"
                      }`}
                    >
                      <span>{page.label}</span>
                      <span
                        className={`text-[10px] ${
                          active ? "text-[#111111]/70" : "text-zinc-500"
                        }`}
                      >
                        {page.href}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-[#111111] hover:bg-[#1C1C1E] text-white border border-white/20 shadow-xl rounded-full px-3.5 py-2 flex items-center gap-2 text-xs font-semibold transition-all"
        >
          <Layers className="w-3.5 h-3.5 text-[#FACC15]" />
          <span className="max-w-[130px] truncate">{current}</span>
          <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
        </button>
      )}
    </div>
  );
}
