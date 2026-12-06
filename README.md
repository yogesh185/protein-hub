# Protein Hub — UI-Only Demo MVP (User & Admin)

Prepared by YARVO for **Protein Hub (Bhopal)**.

This is a **UI-only Demo MVP** with **no backend or database required**—all storefront data, cart items, enquiries, and admin edits run in-browser using React Context + `localStorage` seeded from `src/lib/seed-data.ts`.

## Pages Included

### User Storefront (11 Pages)
- `/` — Home (Hero, Categories, Featured Products, Brands, Trust Strip, Reviews, Bhopal Store Info)
- `/shop` — Shop All (Search, Category/Brand/Price/In-Stock filters, Sorting)
- `/categories` — Supplement Categories Directory
- `/brands` — Trusted Brands Directory
- `/brands/[slug]` — Brand Products Landing Page (e.g. `/brands/optimum-nutrition`)
- `/products/[slug]` — Product Details (Gallery, Size/Flavour variants, Highlights, Tabs, Recommended)
- `/cart` — Enquiry Cart (Step 1)
- `/enquiry/details` — Delivery & Customer Details (Step 2)
- `/enquiry/summary` — Enquiry Summary & WhatsApp CTA (Step 3)
- `/about` — About Protein Hub
- `/contact` — Contact & Bhopal Store Info

### Admin Panel (2 Pages)
- `/admin/login` — Staff Admin Login (with One-Click Demo Access or `ProteinHub@2026`)
- `/admin` — Admin Dashboard (Overview stats, Products CRUD, Categories & Brands, Enquiries log, Store Settings, Reset Demo Data)

### Demo Page Switcher
A floating **Demo Page Switcher** pill in the bottom-right corner lets you jump to any User or Admin page with one click.

## Run Locally

```bash
npm install
npm run dev
```
