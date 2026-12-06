import type { Metadata } from "next";
import { Oswald, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCategories, getStoreSettings } from "@/lib/db";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Protein Hub — Authentic Sports Nutrition & Supplements in Bhopal",
  description:
    "Shop 100% genuine whey protein, creatine, mass gainers, pre-workouts, and vitamins at Protein Hub Bhopal. Same-day delivery across Bhopal and pan-India shipping.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getStoreSettings();
  const categories = getCategories();

  return (
    <html lang="en" className={`${jakarta.variable} ${oswald.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        <CartProvider>
          <Navbar settings={settings} categories={categories} />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} categories={categories} />
        </CartProvider>
      </body>
    </html>
  );
}
