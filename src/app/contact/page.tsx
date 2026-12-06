import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from "lucide-react";
import { getStoreSettings } from "@/lib/db";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const settings = getStoreSettings();
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hi Protein Hub! I have a question about supplements / delivery."
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl font-extrabold text-[#111111] tracking-tight">
          Contact &amp; Store Info
        </h1>
        <p className="text-sm text-zinc-500 mt-1.5">
          Reach our Bhopal store team directly on WhatsApp, by phone, or visit us
          in person.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-2">
            <MapPin className="w-5 h-5 text-[#111111]" />
            <h2 className="font-bold text-sm text-[#111111]">Store Address</h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              {settings.address}
            </p>
            <a
              href={settings.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] underline pt-1"
            >
              View on Google Maps <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-2">
            <Clock className="w-5 h-5 text-[#111111]" />
            <h2 className="font-bold text-sm text-[#111111]">Opening Hours</h2>
            <p className="text-sm text-zinc-600">{settings.openingHours}</p>
          </div>

          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-2">
            <Phone className="w-5 h-5 text-[#111111]" />
            <h2 className="font-bold text-sm text-[#111111]">Phone &amp; Email</h2>
            <p className="text-sm text-zinc-600">
              <a href={`tel:${settings.phone}`} className="hover:underline block">
                {settings.phone}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="hover:underline flex items-center gap-1.5 mt-1"
              >
                <Mail className="w-3.5 h-3.5" />
                {settings.email}
              </a>
            </p>
          </div>

          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-2">
            <Truck className="w-5 h-5 text-[#111111]" />
            <h2 className="font-bold text-sm text-[#111111]">
              Delivery Coverage
            </h2>
            <p className="text-xs text-zinc-600 leading-relaxed">
              {settings.deliveryInfo}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#111111] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-wider bg-[#FACC15] text-[#111111] px-3 py-1 rounded-full">
              Fastest Response
            </span>
            <h2 className="text-2xl font-extrabold">
              Message Us on WhatsApp
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Have a question about flavour availability, batch verification, or
              same-day delivery in Bhopal? Chat directly with our store staff.
            </p>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm py-3.5 px-6 rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp ({settings.phone})
          </a>
        </div>
      </div>
    </div>
  );
}
