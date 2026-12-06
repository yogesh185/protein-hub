import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Headphones,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProductCard } from "@/components/ProductCard";
import {
  getBrands,
  getCategories,
  getProducts,
  getStoreSettings,
} from "@/lib/db";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getStoreSettings();
  const categories = getCategories();
  const brands = getBrands();
  const featuredProducts = getProducts({ featuredOnly: true }).slice(0, 8);
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hi Protein Hub! I need help choosing a supplement."
  );

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative bg-[#111111] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 relative z-10 space-y-6">
            <div className="inline-flex items-center gap-3">
              <span className="w-8 h-0.5 bg-[#FACC15]" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FACC15]">
                {settings.tagline}
              </span>
            </div>

            <h1 className="font-[family-name:var(--font-oswald)] text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.02]">
              {settings.heroHeadline}
            </h1>

            <p className="text-zinc-300 text-base sm:text-lg max-w-xl leading-relaxed">
              {settings.heroSubheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm sm:text-base px-6 py-3.5 rounded-lg transition-colors"
              >
                Explore Supplements
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/25 hover:border-[#FACC15] hover:text-[#FACC15] text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#FACC15]" />
                Contact on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#18181B]">
              <img
                src="/images/hero-banner.jpg"
                alt="Protein Hub Sports Nutrition & Supplements"
                className="w-full h-[280px] sm:h-[360px] lg:h-[420px] object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/60 via-transparent to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Explore our range of supplements
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:text-zinc-600 shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-[#F8F8FA] hover:bg-white border border-zinc-200 hover:border-[#FACC15] rounded-xl p-4 flex flex-col items-center text-center transition-all hover:shadow-sm"
            >
              <div className="w-12 h-12 rounded-lg bg-white border border-zinc-200 group-hover:border-[#FACC15] group-hover:bg-[#FACC15]/10 flex items-center justify-center text-[#111111] mb-3 transition-colors">
                <CategoryIcon icon={cat.icon} className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-[#111111] leading-snug">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="bg-[#F8F8FA] border-y border-zinc-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
                Featured Products
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                Top picks from Protein Hub
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:text-zinc-600 shrink-0"
            >
              Shop All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Shop by Brand */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Shop by Brand
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              100% authorized &amp; batch-verified brands
            </p>
          </div>
          <Link
            href="/brands"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:text-zinc-600 shrink-0"
          >
            All Brands <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/shop?brand=${brand.slug}`}
              className="bg-white border border-zinc-200 hover:border-[#111111] rounded-xl p-4 flex flex-col justify-between transition-all hover:shadow-sm"
            >
              <div>
                <div className="text-sm font-extrabold text-[#111111]">
                  {brand.name}
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  {brand.country} · {brand.productCount ?? 0} products
                </div>
              </div>
              <span className="mt-3 text-xs font-semibold text-[#111111] inline-flex items-center gap-1">
                Explore <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Why Protein Hub */}
      <section className="bg-[#111111] text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-[#FACC15] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">100% Genuine Products</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Sourced from trusted brands &amp; official importers
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-[#FACC15] shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Local &amp; Pan-India Delivery</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Same-day in Bhopal and fast shipping across India
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-[#FACC15] shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Expert Support</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Get the right supplement stack for your fitness goal
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-[#FACC15] shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Fitness Focused</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Curated supplements for beginners &amp; athletes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F8F8FA] border border-zinc-200 flex items-center justify-center font-extrabold text-lg text-[#111111]">
              G
            </div>
            <div>
              <div className="font-extrabold text-lg text-[#111111]">
                Rated 4.9/5 on Google
              </div>
              <div className="flex items-center gap-1 text-[#FACC15]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#FACC15] text-[#FACC15]" />
                ))}
                <span className="text-xs text-zinc-500 ml-1.5">
                  Verified Bhopal Store Reviews
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {settings.reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#F8F8FA] border border-zinc-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <p className="text-sm text-[#111111] leading-relaxed">
                &ldquo;{rev.quote}&rdquo;
              </p>
              <div className="mt-4 pt-3 border-t border-zinc-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#111111]">
                  — {rev.author}
                </span>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Store Information */}
      <section className="bg-[#F8F8FA] border-t border-zinc-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-wider bg-[#FACC15] text-[#111111] px-3 py-1 rounded-full">
              Visit Our Store in Bhopal
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Protein Hub — MP Nagar, Bhopal
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl">
              {settings.deliveryInfo}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-bold text-[#111111]">Store Address</div>
                  <div className="text-zinc-600 mt-0.5">{settings.address}</div>
                </div>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-bold text-[#111111]">Opening Hours</div>
                  <div className="text-zinc-600 mt-0.5">{settings.openingHours}</div>
                  <div className="text-zinc-600 mt-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    {settings.phone}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#111111] text-white rounded-2xl p-6 sm:p-8 space-y-4">
            <h3 className="text-xl font-bold">Need Supplement Guidance?</h3>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Send your cart or ask our Bhopal store team directly on WhatsApp.
              We&apos;ll confirm stock, batch authenticity, and same-day or
              all-India delivery charges.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-5 py-3 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Us
              </a>
              <a
                href={settings.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 border border-white/25 hover:border-white text-white font-semibold text-sm px-5 py-3 rounded-lg transition-colors"
              >
                Open Maps
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
