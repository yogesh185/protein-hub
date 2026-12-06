import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { Category, StoreSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function Footer({
  settings,
  categories,
}: {
  settings: StoreSettings;
  categories: Category[];
}) {
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hi Protein Hub! I have a supplement enquiry."
  );

  return (
    <footer className="bg-[#111111] text-zinc-300 border-t border-white/10 pb-16 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="space-y-4">
          <Link
            href="/"
            className="font-[family-name:var(--font-oswald)] text-2xl font-bold tracking-tight uppercase inline-flex items-center gap-1"
          >
            <span className="text-white">PROTEIN</span>
            <span className="text-[#FACC15]">HUB</span>
          </Link>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Bhopal&apos;s trusted store for genuine supplements, whey proteins,
            vitamins, and fitness essentials.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <a
              href="https://instagram.com/proteinhubph"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @proteinhubph"
              className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#FACC15] hover:text-[#111111] flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#FACC15] hover:text-[#111111] flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2">
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                <path d="m10 15 5-3-5-3v6Z" />
              </svg>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#FACC15] hover:text-[#111111] flex items-center justify-center transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a
              href={settings.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Maps"
              className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#FACC15] hover:text-[#111111] flex items-center justify-center transition-colors"
            >
              <MapPin className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm text-zinc-400">
            <li>
              <Link href="/" className="hover:text-[#FACC15] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-[#FACC15] transition-colors">
                Shop All
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-[#FACC15] transition-colors">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/brands" className="hover:text-[#FACC15] transition-colors">
                Brands
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#FACC15] transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#FACC15] transition-colors">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Categories
          </h3>
          <ul className="space-y-2.5 text-sm text-zinc-400">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="hover:text-[#FACC15] transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Us */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Contact Us
          </h3>
          <ul className="space-y-3 text-sm text-zinc-400">
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#FACC15] shrink-0" />
              <a href={`tel:${settings.phone}`} className="hover:text-white">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#FACC15] shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-white">
                {settings.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#FACC15] shrink-0" />
              <span>{settings.openingHours}</span>
            </li>
          </ul>
          <a
            href={settings.mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 border border-white/25 hover:border-[#FACC15] hover:text-[#FACC15] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
          >
            Get Directions <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Trust Strip */}
      <div className="border-t border-white/10 bg-[#0D0D0F] py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>Same-Day Delivery in Bhopal</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>Pan-India In-House Delivery</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>100% Genuine Products</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Headphones className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>Expert Support</span>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 py-5 px-4 sm:px-6 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
            Prepared by YARVO.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-zinc-300 transition-colors">
              Staff Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
