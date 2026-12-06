# Protein Hub — Website & Product Management System

Prepared by YARVO for **Protein Hub (Bhopal)**.

## Features Implemented

- **Public Storefront**
  - **Home (`/`)**: Announcement bar (Bhopal & all-India delivery), charcoal/yellow hero, Shop by Category, Featured Products, Shop by Brand, Why Protein Hub, Google Reviews, and Bhopal Store Info.
  - **Shop All (`/shop`)**: Search by name or brand, multi-filter sidebar (categories, brands, price range, in-stock toggle), and sorting (newest, featured, price).
  - **Categories (`/categories`)** & **Brands (`/brands`)**: Dedicated browsing directories.
  - **Product Details (`/products/[slug]`)**: Image gallery, variant selectors (size & flavour), quantity stepper, Add to Cart, direct WhatsApp enquiry button, highlights, tabs (Description, Nutritional Info, How to Use), and recommended products.
  - **Cart & WhatsApp Enquiry Flow (`/cart` → `/enquiry/details` → `/enquiry/summary`)**: 3-step enquiry flow that builds a structured WhatsApp message with selected items, subtotal, customer contact, and Bhopal/pan-India delivery details.
  - **About Us (`/about`)** & **Contact (`/contact`)**: Store credibility, address, opening hours, map link, and WhatsApp support.
- **Staff Admin Dashboard (`/admin`, `/admin/login`)**
  - Server-side password authentication with HTTP-only signed session cookie.
  - Overview metrics (total products, active products, out-of-stock, recently updated).
  - Full Product CRUD (add, edit, preview, publish/unpublish, stock toggle, variants, image upload, delete).
  - Category & Brand management.
  - Store & WhatsApp settings management.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Admin Access

- URL: [http://localhost:3000/admin](http://localhost:3000/admin)
- Default local password: `ProteinHub@2026` (configure via `ADMIN_PASSWORD` in `.env.local` for production).

## Database

Uses Node.js built-in `node:sqlite` (`data/proteinhub.db`) with automatic schema initialization and seed data on first boot.
