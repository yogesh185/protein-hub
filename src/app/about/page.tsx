import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { getStoreSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const settings = getStoreSettings();

  return (
    <div>
      <section className="bg-[#111111] text-white py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#FACC15]">
            About Protein Hub Bhopal
          </span>
          <h1 className="font-[family-name:var(--font-oswald)] text-4xl sm:text-5xl font-bold uppercase tracking-tight">
            Honest Supplements. Zero Counterfeits.
          </h1>
          <p className="text-zinc-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Protein Hub was built in Bhopal with a single mission: give athletes,
            students, and everyday fitness enthusiasts direct access to 100%
            genuine sports nutrition without inflated pricing or guesswork.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#F8F8FA] border border-zinc-200 rounded-2xl p-6 space-y-2">
            <ShieldCheck className="w-7 h-7 text-[#111111]" />
            <h2 className="font-extrabold text-lg text-[#111111]">
              Official Importer Stock
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Every tub and jar is sourced directly from authorized brand
              distributors with scratch-code verification at the counter.
            </p>
          </div>

          <div className="bg-[#F8F8FA] border border-zinc-200 rounded-2xl p-6 space-y-2">
            <Truck className="w-7 h-7 text-[#111111]" />
            <h2 className="font-extrabold text-lg text-[#111111]">
              Bhopal &amp; All-India
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Same-day delivery across Bhopal and reliable courier dispatch to
              cities across Madhya Pradesh and India.
            </p>
          </div>

          <div className="bg-[#F8F8FA] border border-zinc-200 rounded-2xl p-6 space-y-2">
            <Award className="w-7 h-7 text-[#111111]" />
            <h2 className="font-extrabold text-lg text-[#111111]">
              Practical Guidance
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Whether you&apos;re starting whey protein for the first time or
              stacking creatine and pre-workout, our team helps you pick what fits.
            </p>
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Visit Us in Person
            </div>
            <h3 className="text-xl font-extrabold text-[#111111]">
              {settings.storeName} — Bhopal
            </h3>
            <p className="text-sm text-zinc-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 shrink-0" />
              {settings.address}
            </p>
          </div>

          <Link
            href="/shop"
            className="bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-6 py-3.5 rounded-lg inline-flex items-center gap-2 shrink-0"
          >
            Explore Catalogue
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
