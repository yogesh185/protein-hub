"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  Home,
  LayoutGrid,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Store,
  Tag,
  Truck,
  X,
} from "lucide-react";
import type { Category, StoreSettings } from "@/lib/types";
import { useCart } from "./CartContext";

export function Navbar({
  settings,
  categories,
}: {
  settings: StoreSettings;
  categories: Category[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [catOpen, setCatOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop All" },
    { href: "/categories", label: "Categories" },
    { href: "/brands", label: "Brands" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#111111] text-white border-b border-white/10">
        {/* Announcement Bar */}
        <div className="bg-[#0B0B0C] border-b border-white/10 text-[11px] sm:text-xs py-2 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span>{settings.announcementBhopal}</span>
            </span>
            <span className="hidden sm:inline text-zinc-600">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span>{settings.announcementIndia}</span>
            </span>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 -ml-2 text-zinc-200 hover:text-white"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <Link
            href="/"
            className="font-[family-name:var(--font-oswald)] text-2xl sm:text-[26px] font-bold tracking-tight uppercase flex items-center gap-1 shrink-0"
          >
            <span className="text-white">PROTEIN</span>
            <span className="text-[#FACC15]">HUB</span>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-200">
            <Link
              href="/"
              className={`hover:text-[#FACC15] transition-colors ${
                pathname === "/" ? "text-[#FACC15] font-semibold" : ""
              }`}
            >
              Home
            </Link>
            <Link
              href="/shop"
              className={`hover:text-[#FACC15] transition-colors ${
                pathname.startsWith("/shop") ? "text-[#FACC15] font-semibold" : ""
              }`}
            >
              Shop
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <Link
                href="/categories"
                className={`inline-flex items-center gap-1 hover:text-[#FACC15] transition-colors py-2 ${
                  pathname.startsWith("/categories")
                    ? "text-[#FACC15] font-semibold"
                    : ""
                }`}
              >
                Categories
                <ChevronDown className="w-3.5 h-3.5" />
              </Link>
              {catOpen && (
                <div className="absolute left-0 top-full w-60 bg-[#18181B] border border-white/10 rounded-lg shadow-xl py-2 z-50">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${cat.slug}`}
                      onClick={() => setCatOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-sm text-zinc-200 hover:bg-white/5 hover:text-[#FACC15]"
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-zinc-500">
                        {cat.productCount ?? 0}
                      </span>
                    </Link>
                  ))}
                  <div className="border-t border-white/10 mt-1 pt-1">
                    <Link
                      href="/categories"
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FACC15] hover:bg-white/5"
                    >
                      All Categories →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/brands"
              className={`hover:text-[#FACC15] transition-colors ${
                pathname.startsWith("/brands") ? "text-[#FACC15] font-semibold" : ""
              }`}
            >
              Brands
            </Link>
            <Link
              href="/about"
              className={`hover:text-[#FACC15] transition-colors ${
                pathname === "/about" ? "text-[#FACC15] font-semibold" : ""
              }`}
            >
              About Us
            </Link>
            <Link
              href="/contact"
              className={`hover:text-[#FACC15] transition-colors ${
                pathname === "/contact" ? "text-[#FACC15] font-semibold" : ""
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-zinc-200 hover:text-[#FACC15] transition-colors"
              aria-label="Search supplements"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/cart"
              className="relative p-2 text-zinc-200 hover:text-[#FACC15] transition-colors"
              aria-label="View enquiry cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {hydrated && totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FACC15] text-[#111111] text-[11px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-white/10 bg-[#18181B] px-4 py-3">
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto flex gap-2">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search whey protein, creatine, Optimum Nutrition, MuscleBlaze..."
                className="flex-1 bg-[#111111] border border-white/15 rounded-lg px-4 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FACC15]"
              />
              <button
                type="submit"
                className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-semibold text-sm px-5 py-2 rounded-lg transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#141416] text-white h-full p-5 flex flex-col justify-between overflow-y-auto shadow-2xl border-r border-white/10">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase flex items-center gap-1"
                >
                  <span>PROTEIN</span>
                  <span className="text-[#FACC15]">HUB</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {navLinks.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#FACC15] text-[#111111]"
                          : "text-zinc-200 hover:bg-white/5"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-5 border-t border-white/10 space-y-2.5 text-xs text-zinc-400">
              <div className="font-bold uppercase tracking-wider text-zinc-500">
                Connect With Us
              </div>
              <div className="text-zinc-300">@proteinhubph</div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>{settings.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>{settings.email}</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#111111] border-t border-white/10 px-2 py-1.5 flex items-center justify-around">
        {[
          { href: "/", label: "Home", icon: Home },
          { href: "/shop", label: "Shop", icon: Store },
          { href: "/categories", label: "Categories", icon: LayoutGrid },
          { href: "/brands", label: "Brands", icon: Tag },
          { href: "/cart", label: "Cart", icon: ShoppingBag, badge: totalItems },
        ].map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
                active ? "text-[#FACC15]" : "text-zinc-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge !== undefined && hydrated && item.badge > 0 && (
                <span className="absolute top-0 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FACC15] text-[#111111] text-[10px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
