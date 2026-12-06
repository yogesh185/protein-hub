import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type {
  Brand,
  Category,
  EnquiryRecord,
  NutritionRow,
  Product,
  ProductHighlight,
  ProductVariant,
  StoreReview,
  StoreSettings,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "proteinhub.db");

declare global {
  var __proteinHubDb: DatabaseSync | undefined;
}

function getDb(): DatabaseSync {
  if (globalThis.__proteinHubDb) {
    return globalThis.__proteinHubDb;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      icon TEXT DEFAULT 'package',
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS brands (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      country TEXT DEFAULT '',
      featured INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      subtitle TEXT DEFAULT '',
      description TEXT DEFAULT '',
      brand_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      price INTEGER NOT NULL,
      compare_price INTEGER,
      images TEXT NOT NULL,
      variants TEXT NOT NULL,
      highlights TEXT NOT NULL,
      nutritional_info TEXT NOT NULL,
      how_to_use TEXT DEFAULT '',
      in_stock INTEGER DEFAULT 1,
      published INTEGER DEFAULT 1,
      featured INTEGER DEFAULT 0,
      bestseller INTEGER DEFAULT 0,
      recommended_ids TEXT DEFAULT '[]',
      updated_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (brand_id) REFERENCES brands(id),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      delivery_type TEXT NOT NULL,
      address TEXT NOT NULL,
      items_summary TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  seedIfEmpty(db);
  globalThis.__proteinHubDb = db;
  return db;
}

function seedIfEmpty(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) as count FROM categories").get() as
    | { count: number }
    | undefined;
  if (row && row.count > 0) return;

  const categories: Category[] = [
    {
      id: "cat-whey",
      name: "Whey Protein",
      slug: "whey-protein",
      description: "Fast-absorbing whey isolate, concentrate, and hydro blends for lean muscle recovery.",
      icon: "package",
      sortOrder: 1,
    },
    {
      id: "cat-gainer",
      name: "Mass Gainers",
      slug: "mass-gainers",
      description: "Calorie-dense protein and complex carb formulas for healthy weight and size gain.",
      icon: "dumbbell",
      sortOrder: 2,
    },
    {
      id: "cat-creatine",
      name: "Creatine",
      slug: "creatine",
      description: "Micronized creatine monohydrate to support strength, power output, and ATP regeneration.",
      icon: "zap",
      sortOrder: 3,
    },
    {
      id: "cat-preworkout",
      name: "Pre-Workout",
      slug: "pre-workout",
      description: "High-focus, pump, and endurance formulas to power intense training sessions.",
      icon: "flame",
      sortOrder: 4,
    },
    {
      id: "cat-vitamins",
      name: "Vitamins & Minerals",
      slug: "vitamins-minerals",
      description: "Daily multivitamins, omega-3 fish oil, ZMA, and joint support essentials.",
      icon: "pill",
      sortOrder: 5,
    },
    {
      id: "cat-weight",
      name: "Weight Management",
      slug: "weight-management",
      description: "L-Carnitine, CLA, and metabolism-support supplements for cutting phases.",
      icon: "scale",
      sortOrder: 6,
    },
    {
      id: "cat-bars",
      name: "Protein Bars & Snacks",
      slug: "protein-bars-snacks",
      description: "High-protein bars, peanut butter, and convenient on-the-go nutrition.",
      icon: "cookie",
      sortOrder: 7,
    },
    {
      id: "cat-accessories",
      name: "Accessories",
      slug: "accessories",
      description: "Leak-proof shakers, gym bottles, lifting straps, and funnels.",
      icon: "cup-soda",
      sortOrder: 8,
    },
  ];

  const insertCat = db.prepare(
    "INSERT INTO categories (id, name, slug, description, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const c of categories) {
    insertCat.run(c.id, c.name, c.slug, c.description, c.icon, c.sortOrder);
  }

  const brands: Brand[] = [
    {
      id: "brand-on",
      name: "Optimum Nutrition",
      slug: "optimum-nutrition",
      description: "Global leader in sports nutrition, known for Gold Standard 100% Whey.",
      country: "USA",
      featured: true,
    },
    {
      id: "brand-mb",
      name: "MuscleBlaze",
      slug: "muscleblaze",
      description: "India's trusted sports nutrition brand with lab-tested Biozyme & CreAMP series.",
      country: "India",
      featured: true,
    },
    {
      id: "brand-dymatize",
      name: "Dymatize",
      slug: "dymatize",
      description: "Science-backed hydrolyzed whey isolates and high-calorie mass gainers.",
      country: "USA",
      featured: true,
    },
    {
      id: "brand-gat",
      name: "GAT Sport",
      slug: "gat-sport",
      description: "Performance-driven pre-workouts and strength formulations.",
      country: "USA",
      featured: true,
    },
    {
      id: "brand-myprotein",
      name: "Myprotein",
      slug: "myprotein",
      description: "Clean, everyday sports nutrition and high-protein snacks.",
      country: "UK",
      featured: true,
    },
    {
      id: "brand-gnc",
      name: "GNC",
      slug: "gnc",
      description: "Trusted daily multivitamins, fish oils, and wellness essentials.",
      country: "USA",
      featured: false,
    },
  ];

  const insertBrand = db.prepare(
    "INSERT INTO brands (id, name, slug, description, country, featured) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const b of brands) {
    insertBrand.run(b.id, b.name, b.slug, b.description, b.country, b.featured ? 1 : 0);
  }

  const now = new Date().toISOString();
  const products = [
    {
      id: "prod-on-gold-whey",
      name: "Gold Standard Whey",
      slug: "gold-standard-whey",
      subtitle: "100% Whey Protein for Muscle Building & Recovery",
      description:
        "Optimum Nutrition Gold Standard 100% Whey is a premium quality whey protein isolate-primary blend that supports muscle building, post-workout recovery, and daily protein intake. Every batch at Protein Hub Bhopal is 100% authentic with verifiable importer seal.",
      brandId: "brand-on",
      categoryId: "cat-whey",
      price: 4499,
      comparePrice: 5299,
      images: ["/images/products/whey-gold.jpg", "/images/products/whey-mb.jpg"],
      variants: [
        { id: "v-on-1kg-dc", size: "1 kg", flavour: "Double Rich Chocolate", price: 4499, comparePrice: 5299, inStock: true },
        { id: "v-on-1kg-van", size: "1 kg", flavour: "Vanilla Ice Cream", price: 4499, comparePrice: 5299, inStock: true },
        { id: "v-on-2kg-dc", size: "2 kg", flavour: "Double Rich Chocolate", price: 7999, comparePrice: 9299, inStock: true },
        { id: "v-on-227-dc", size: "2.27 kg", flavour: "Double Rich Chocolate", price: 8699, comparePrice: 9999, inStock: true },
      ],
      highlights: [
        { label: "Protein/Serving", value: "24 g" },
        { label: "BCAAs", value: "5.5 g" },
        { label: "Glutamine", value: "4 g" },
        { label: "Absorption", value: "Fast" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "30.4 g (1 Scoop)" },
        { nutrient: "Energy", amount: "120 kcal" },
        { nutrient: "Protein", amount: "24 g" },
        { nutrient: "Total Carbohydrates", amount: "3 g" },
        { nutrient: "Total Fat", amount: "1.5 g" },
      ],
      howToUse:
        "Mix 1 rounded scoop (30.4 g) in 180–240 ml of cold water or skimmed milk. Shake well for 20–30 seconds and consume within 30 minutes after your workout or anytime to meet daily protein goals.",
      inStock: true,
      published: true,
      featured: true,
      bestseller: true,
      recommendedIds: ["prod-mb-creatine", "prod-gat-nitraflex", "prod-ph-shaker"],
    },
    {
      id: "prod-mb-biozyme-whey",
      name: "Biozyme Performance Whey",
      slug: "biozyme-performance-whey",
      subtitle: "Clinically Tested Enhanced Absorption Formula",
      description:
        "MuscleBlaze Biozyme Performance Whey is engineered with Enhanced Absorption Formula (EAF) for 50% higher protein absorption and 60% higher BCAA absorption, ideal for Indian diets and intense resistance training.",
      brandId: "brand-mb",
      categoryId: "cat-whey",
      price: 2799,
      comparePrice: 3299,
      images: ["/images/products/whey-mb.jpg"],
      variants: [
        { id: "v-mb-1kg-rc", size: "1 kg", flavour: "Rich Chocolate", price: 2799, comparePrice: 3299, inStock: true },
        { id: "v-mb-2kg-rc", size: "2 kg", flavour: "Rich Chocolate", price: 5199, comparePrice: 6199, inStock: true },
        { id: "v-mb-1kg-kc", size: "1 kg", flavour: "Kesar Kulfi", price: 2849, comparePrice: 3299, inStock: true },
      ],
      highlights: [
        { label: "Protein/Serving", value: "25 g" },
        { label: "BCAAs", value: "5.51 g" },
        { label: "EAAs", value: "11.75 g" },
        { label: "Absorption", value: "EAF Tech" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "36 g (1 Scoop)" },
        { nutrient: "Energy", amount: "140 kcal" },
        { nutrient: "Protein", amount: "25 g" },
        { nutrient: "Total Carbohydrates", amount: "5.5 g" },
        { nutrient: "Total Fat", amount: "1.9 g" },
      ],
      howToUse:
        "Add 1 level scoop (36 g) to 200 ml chilled water. Shake vigorously for 15–20 seconds and enjoy post-workout.",
      inStock: true,
      published: true,
      featured: true,
      bestseller: true,
      recommendedIds: ["prod-mb-creatine", "prod-ph-shaker"],
    },
    {
      id: "prod-dymatize-iso100",
      name: "ISO100 Hydrolyzed Whey",
      slug: "dymatize-iso100",
      subtitle: "Ultra-Fast Digesting 100% Hydrolyzed Whey Isolate",
      description:
        "Dymatize ISO100 delivers 25 g of super-fast-digesting hydrolyzed 100% whey protein isolate with minimal carbs and fat—crafted for athletes seeking rapid amino acid delivery and lean muscle definition.",
      brandId: "brand-dymatize",
      categoryId: "cat-whey",
      price: 6499,
      comparePrice: 7499,
      images: ["/images/products/iso-100.jpg"],
      variants: [
        { id: "v-iso-136-fc", size: "1.36 kg", flavour: "Gourmet Chocolate", price: 6499, comparePrice: 7499, inStock: true },
        { id: "v-iso-23-fc", size: "2.3 kg", flavour: "Gourmet Chocolate", price: 10499, comparePrice: 11999, inStock: true },
        { id: "v-iso-23-fp", size: "2.3 kg", flavour: "Fruity Pebbles", price: 10699, comparePrice: 11999, inStock: true },
      ],
      highlights: [
        { label: "Protein/Serving", value: "25 g" },
        { label: "BCAAs", value: "5.5 g" },
        { label: "Sugar", value: "<1 g" },
        { label: "Type", value: "Hydro Isolate" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "32 g (1 Scoop)" },
        { nutrient: "Energy", amount: "120 kcal" },
        { nutrient: "Protein", amount: "25 g" },
        { nutrient: "Sugar", amount: "<1 g" },
        { nutrient: "Total Fat", amount: "0.5 g" },
      ],
      howToUse:
        "Mix 1 scoop in 150–180 ml of cold water or milk immediately post-training or first thing in the morning.",
      inStock: true,
      published: true,
      featured: true,
      bestseller: false,
      recommendedIds: ["prod-mb-creatine", "prod-gat-nitraflex"],
    },
    {
      id: "prod-mb-creatine",
      name: "Creatine Monohydrate",
      slug: "muscleblaze-creatine-monohydrate",
      subtitle: "100% Pure Micronized Creatine for Strength & Power",
      description:
        "MuscleBlaze Creatine Monohydrate provides 3 g of ultra-pure, fast-dissolving micronized creatine per serving to replenish ATP stores, boost explosive strength, and support lean muscle volume.",
      brandId: "brand-mb",
      categoryId: "cat-creatine",
      price: 1349,
      comparePrice: 1699,
      images: ["/images/products/whey-mb.jpg"],
      variants: [
        { id: "v-cr-250-uf", size: "250 g", flavour: "Unflavoured", price: 1349, comparePrice: 1699, inStock: true },
        { id: "v-cr-100-uf", size: "100 g", flavour: "Unflavoured", price: 699, comparePrice: 899, inStock: true },
        { id: "v-cr-250-ci", size: "250 g", flavour: "Citrus Blast", price: 1449, comparePrice: 1799, inStock: true },
      ],
      highlights: [
        { label: "Creatine/Serving", value: "3 g" },
        { label: "Purity", value: "100% Pure" },
        { label: "Grade", value: "Micronized" },
        { label: "Servings", value: "83" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "3 g (1 Scoop)" },
        { nutrient: "Creatine Monohydrate", amount: "3000 mg" },
        { nutrient: "Energy", amount: "0 kcal" },
      ],
      howToUse:
        "Mix 1 scoop (3 g) in 200 ml of water, juice, or your post-workout whey shake once daily. Stay well hydrated throughout the day.",
      inStock: true,
      published: true,
      featured: true,
      bestseller: true,
      recommendedIds: ["prod-on-gold-whey", "prod-mb-biozyme-whey"],
    },
    {
      id: "prod-gat-nitraflex",
      name: "Nitraflex Pre-Workout",
      slug: "gat-nitraflex-pre-workout",
      subtitle: "High-Intensity Energy, Pump & Focus Formula",
      description:
        "GAT Sport Nitraflex is a clinically formulated single-scoop pre-workout designed to maximize training intensity, vascular muscle pumps, and mental alertness without mid-workout crash.",
      brandId: "brand-gat",
      categoryId: "cat-preworkout",
      price: 3199,
      comparePrice: 3899,
      images: ["/images/products/preworkout.jpg"],
      variants: [
        { id: "v-gat-30-fp", size: "30 Servings", flavour: "Fruit Punch", price: 3199, comparePrice: 3899, inStock: true },
        { id: "v-gat-30-wm", size: "30 Servings", flavour: "Watermelon", price: 3199, comparePrice: 3899, inStock: true },
        { id: "v-gat-30-ga", size: "30 Servings", flavour: "Green Apple", price: 3199, comparePrice: 3899, inStock: false },
      ],
      highlights: [
        { label: "Servings", value: "30" },
        { label: "Caffeine", value: "325 mg" },
        { label: "Citrulline", value: "High Pump" },
        { label: "Beta-Alanine", value: "Endurance" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "10 g (1 Scoop)" },
        { nutrient: "Vasoactive Pump Complex", amount: "3500 mg" },
        { nutrient: "Caffeine Anhydrous", amount: "325 mg" },
      ],
      howToUse:
        "Assess tolerance with half a scoop first. Mix 1 scoop in 250 ml cold water 20–30 minutes before training. Do not exceed 1 scoop in 24 hours.",
      inStock: true,
      published: true,
      featured: true,
      bestseller: false,
      recommendedIds: ["prod-on-gold-whey", "prod-mb-creatine"],
    },
    {
      id: "prod-dymatize-mass",
      name: "Super Mass Gainer",
      slug: "dymatize-super-mass-gainer",
      subtitle: "High-Calorie Protein & Complex Carb Mass Builder",
      description:
        "Dymatize Super Mass Gainer is formulated for hardgainers looking to pack on quality mass and strength, delivering 52 g protein and 1,280 calories per full serving along with added creatine and vitamins.",
      brandId: "brand-dymatize",
      categoryId: "cat-gainer",
      price: 5499,
      comparePrice: 6499,
      images: ["/images/products/mass-gainer.jpg"],
      variants: [
        { id: "v-smg-3kg-ch", size: "3 kg", flavour: "Rich Chocolate", price: 5499, comparePrice: 6499, inStock: true },
        { id: "v-smg-54kg-ch", size: "5.4 kg", flavour: "Rich Chocolate", price: 8799, comparePrice: 9999, inStock: true },
      ],
      highlights: [
        { label: "Protein/Serving", value: "52 g" },
        { label: "Calories", value: "1280 kcal" },
        { label: "Creatine", value: "1 g" },
        { label: "BCAAs", value: "10.7 g" },
      ],
      nutritionalInfo: [
        { nutrient: "Energy", amount: "1280 kcal" },
        { nutrient: "Protein", amount: "52 g" },
        { nutrient: "Carbohydrates", amount: "242 g" },
        { nutrient: "Creatine Monohydrate", amount: "1 g" },
      ],
      howToUse:
        "Blend 2 scoops in 500 ml of cold water or milk. Can be split into two half-servings daily between meals or post-workout.",
      inStock: true,
      published: true,
      featured: true,
      bestseller: false,
      recommendedIds: ["prod-mb-creatine", "prod-gnc-mega-men"],
    },
    {
      id: "prod-on-creatine",
      name: "Micronized Creatine Powder",
      slug: "on-micronized-creatine",
      subtitle: "Pure Creapure-Grade Unflavoured Creatine",
      description:
        "Optimum Nutrition Micronized Creatine Powder mixes effortlessly without gritty residue, supporting high-intensity training performance and muscle recovery.",
      brandId: "brand-on",
      categoryId: "cat-creatine",
      price: 1699,
      comparePrice: 1999,
      images: ["/images/products/whey-mb.jpg"],
      variants: [
        { id: "v-onc-250-uf", size: "250 g", flavour: "Unflavoured", price: 1699, comparePrice: 1999, inStock: true },
      ],
      highlights: [
        { label: "Creatine/Serving", value: "3 g" },
        { label: "Mixability", value: "Micronized" },
        { label: "Fillers", value: "Zero" },
        { label: "Servings", value: "83" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "3 g" },
        { nutrient: "Creatine Monohydrate", amount: "3000 mg" },
      ],
      howToUse: "Stir 1 teaspoon into water or protein shake daily.",
      inStock: true,
      published: true,
      featured: false,
      bestseller: false,
      recommendedIds: ["prod-on-gold-whey"],
    },
    {
      id: "prod-gnc-mega-men",
      name: "Mega Men Sport Multivitamin",
      slug: "gnc-mega-men-sport",
      subtitle: "Daily Micronutrients, Joint & Performance Support",
      description:
        "Clinically studied men's multivitamin tailored for active lifters—packed with B-vitamins, antioxidants, zinc, and magnesium for immunity and energy metabolism.",
      brandId: "brand-gnc",
      categoryId: "cat-vitamins",
      price: 1499,
      comparePrice: 1899,
      images: ["/images/products/mass-gainer.jpg"],
      variants: [
        { id: "v-gnc-90", size: "90 Tablets", flavour: "Unflavoured", price: 1499, comparePrice: 1899, inStock: true },
        { id: "v-gnc-180", size: "180 Tablets", flavour: "Unflavoured", price: 2599, comparePrice: 3199, inStock: true },
      ],
      highlights: [
        { label: "Vitamins & Minerals", value: "40+" },
        { label: "Vitamin D3", value: "1600 IU" },
        { label: "Zinc", value: "15 mg" },
        { label: "Supply", value: "45–90 Days" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "2 Caplets" },
        { nutrient: "Vitamin C", amount: "300 mg" },
        { nutrient: "Vitamin D3", amount: "1600 IU" },
        { nutrient: "Zinc", amount: "15 mg" },
      ],
      howToUse: "Take 1–2 caplets daily with breakfast or lunch.",
      inStock: true,
      published: true,
      featured: false,
      bestseller: false,
      recommendedIds: ["prod-on-gold-whey", "prod-mb-fish-oil"],
    },
    {
      id: "prod-mb-fish-oil",
      name: "Omega-3 Fish Oil Gold",
      slug: "mb-omega-3-fish-oil",
      subtitle: "Triple-Strength EPA & DHA for Heart & Joint Health",
      description:
        "High-potency molecularly distilled fish oil capsules supporting joint mobility, cardiovascular wellness, and inflammation recovery after heavy lifts.",
      brandId: "brand-mb",
      categoryId: "cat-vitamins",
      price: 799,
      comparePrice: 999,
      images: ["/images/products/mass-gainer.jpg"],
      variants: [
        { id: "v-fo-60", size: "60 Softgels", flavour: "Enteric Coated", price: 799, comparePrice: 999, inStock: true },
      ],
      highlights: [
        { label: "Fish Oil", value: "1000 mg" },
        { label: "EPA", value: "180 mg" },
        { label: "DHA", value: "120 mg" },
        { label: "Burp-Free", value: "Yes" },
      ],
      nutritionalInfo: [
        { nutrient: "Fish Oil", amount: "1000 mg" },
        { nutrient: "EPA", amount: "180 mg" },
        { nutrient: "DHA", amount: "120 mg" },
      ],
      howToUse: "Take 1 softgel twice daily with meals.",
      inStock: true,
      published: true,
      featured: false,
      bestseller: false,
      recommendedIds: ["prod-gnc-mega-men"],
    },
    {
      id: "prod-gnc-lcarnitine",
      name: "L-Carnitine Liquid 3000 mg",
      slug: "gnc-l-carnitine-3000",
      subtitle: "Stimulant-Free Fat Metabolism & Endurance Support",
      description:
        "Helps transport fatty acids into the mitochondria to support clean energy conversion during fasted cardio and cutting phases.",
      brandId: "brand-gnc",
      categoryId: "cat-weight",
      price: 1399,
      comparePrice: 1749,
      images: ["/images/products/preworkout.jpg"],
      variants: [
        { id: "v-lc-450-la", size: "450 ml", flavour: "Lemon Twist", price: 1399, comparePrice: 1749, inStock: true },
      ],
      highlights: [
        { label: "L-Carnitine", value: "3000 mg" },
        { label: "Stimulants", value: "Zero" },
        { label: "Sugar", value: "Zero" },
        { label: "Servings", value: "30" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "15 ml" },
        { nutrient: "L-Carnitine", amount: "3000 mg" },
      ],
      howToUse: "Consume 15 ml (1 capful) 20 minutes before cardio or morning workout.",
      inStock: true,
      published: true,
      featured: false,
      bestseller: false,
      recommendedIds: ["prod-dymatize-iso100"],
    },
    {
      id: "prod-myprotein-bar",
      name: "Layered Protein Bar (Box of 12)",
      slug: "myprotein-layered-protein-bar",
      subtitle: "20 g Protein, Low Sugar Indulgent Snack",
      description:
        "Six-layer high-protein snack bar with crunchy crisps and caramel—perfect for hitting protein targets at work or between lectures.",
      brandId: "brand-myprotein",
      categoryId: "cat-bars",
      price: 2499,
      comparePrice: 2999,
      images: ["/images/products/whey-mb.jpg"],
      variants: [
        { id: "v-mpb-12-cb", size: "Box of 12", flavour: "Chocolate Brownie", price: 2499, comparePrice: 2999, inStock: true },
        { id: "v-mpb-12-cc", size: "Box of 12", flavour: "Cookies & Cream", price: 2499, comparePrice: 2999, inStock: false },
      ],
      highlights: [
        { label: "Protein/Bar", value: "20 g" },
        { label: "Sugar", value: "<2 g" },
        { label: "Fibre", value: "6 g" },
        { label: "Pack", value: "12 Bars" },
      ],
      nutritionalInfo: [
        { nutrient: "Serving Size", amount: "60 g (1 Bar)" },
        { nutrient: "Energy", amount: "215 kcal" },
        { nutrient: "Protein", amount: "20 g" },
      ],
      howToUse: "Enjoy 1 bar anytime as a high-protein snack.",
      inStock: true,
      published: true,
      featured: false,
      bestseller: false,
      recommendedIds: ["prod-ph-shaker"],
    },
    {
      id: "prod-ph-shaker",
      name: "Pro Leak-Proof Gym Shaker",
      slug: "pro-leak-proof-gym-shaker",
      subtitle: "700 ml BPA-Free Shaker with Wire Whisk Ball",
      description:
        "Heavy-duty matte black and yellow Protein Hub shaker bottle with stainless steel blender ball for clump-free protein and pre-workout shakes.",
      brandId: "brand-mb",
      categoryId: "cat-accessories",
      price: 399,
      comparePrice: 549,
      images: ["/images/products/mass-gainer.jpg"],
      variants: [
        { id: "v-sh-700-by", size: "700 ml", flavour: "Matte Black & Yellow", price: 399, comparePrice: 549, inStock: true },
      ],
      highlights: [
        { label: "Capacity", value: "700 ml" },
        { label: "Material", value: "BPA-Free" },
        { label: "Whisk", value: "Steel Ball" },
        { label: "Seal", value: "Leak-Proof" },
      ],
      nutritionalInfo: [{ nutrient: "Capacity", amount: "700 ml / 24 oz" }],
      howToUse: "Add liquid first, then powder, drop in the steel whisk ball, snap lid tight, and shake for 15 seconds.",
      inStock: true,
      published: true,
      featured: false,
      bestseller: false,
      recommendedIds: ["prod-on-gold-whey", "prod-mb-creatine"],
    },
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, name, slug, subtitle, description, brand_id, category_id,
      price, compare_price, images, variants, highlights, nutritional_info,
      how_to_use, in_stock, published, featured, bestseller, recommended_ids,
      updated_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of products) {
    insertProduct.run(
      p.id,
      p.name,
      p.slug,
      p.subtitle,
      p.description,
      p.brandId,
      p.categoryId,
      p.price,
      p.comparePrice ?? null,
      JSON.stringify(p.images),
      JSON.stringify(p.variants),
      JSON.stringify(p.highlights),
      JSON.stringify(p.nutritionalInfo),
      p.howToUse,
      p.inStock ? 1 : 0,
      p.published ? 1 : 0,
      p.featured ? 1 : 0,
      p.bestseller ? 1 : 0,
      JSON.stringify(p.recommendedIds),
      now,
      now
    );
  }

  const defaultReviews: StoreReview[] = [
    {
      id: "rev-1",
      author: "Arjun S.",
      rating: 5,
      quote: "Genuine products, best prices in Bhopal. Highly recommended!",
    },
    {
      id: "rev-2",
      author: "Ritesh P.",
      rating: 5,
      quote: "Great collection and very helpful staff.",
    },
    {
      id: "rev-3",
      author: "Kunal M.",
      rating: 5,
      quote: "My go-to store for all supplements.",
    },
  ];

  const settingsEntries: [string, string][] = [
    ["storeName", "Protein Hub"],
    ["tagline", "Sports Nutrition & Supplements"],
    ["heroHeadline", "FUEL YOUR NEXT LEVEL."],
    [
      "heroSubheadline",
      "Discover top supplements, trusted brands and everything you need for your fitness journey.",
    ],
    ["announcementBhopal", "Same-Day Delivery in Bhopal"],
    ["announcementIndia", "Pan-India In-House Delivery"],
    ["whatsappNumber", "919039586069"],
    ["phone", "+91 90395 86069"],
    ["email", "info.proteinhub@gmail.com"],
    ["address", "Adjacent to Bapu Ki Kutia, Kolar Road, Bhopal, Madhya Pradesh"],
    ["mapLink", "https://maps.google.com/?q=Bapu+Ki+Kutia+Kolar+Road+Bhopal"],
    ["openingHours", "Mon – Sun: 10:00 AM – 9:30 PM"],
    [
      "deliveryInfo",
      "Same-day delivery across Bhopal (Kolar Road, MP Nagar, Arera Colony, New Market, BHEL). Pan-India shipping via in-house logistics & trusted couriers.",
    ],
    ["reviews", JSON.stringify(defaultReviews)],
  ];

  const insertSetting = db.prepare(
    "INSERT INTO store_settings (key, value) VALUES (?, ?)"
  );
  for (const [k, v] of settingsEntries) {
    insertSetting.run(k, v);
  }
}

function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    subtitle: String(row.subtitle ?? ""),
    description: String(row.description ?? ""),
    brandId: String(row.brand_id),
    brandName: row.brand_name ? String(row.brand_name) : undefined,
    brandSlug: row.brand_slug ? String(row.brand_slug) : undefined,
    categoryId: String(row.category_id),
    categoryName: row.category_name ? String(row.category_name) : undefined,
    categorySlug: row.category_slug ? String(row.category_slug) : undefined,
    price: Number(row.price),
    comparePrice: row.compare_price != null ? Number(row.compare_price) : undefined,
    images: JSON.parse(String(row.images || "[]")) as string[],
    variants: JSON.parse(String(row.variants || "[]")) as ProductVariant[],
    highlights: JSON.parse(String(row.highlights || "[]")) as ProductHighlight[],
    nutritionalInfo: JSON.parse(String(row.nutritional_info || "[]")) as NutritionRow[],
    howToUse: String(row.how_to_use ?? ""),
    inStock: Boolean(row.in_stock),
    published: Boolean(row.published),
    featured: Boolean(row.featured),
    bestseller: Boolean(row.bestseller),
    recommendedIds: JSON.parse(String(row.recommended_ids || "[]")) as string[],
    updatedAt: String(row.updated_at),
    createdAt: String(row.created_at),
  };
}

export function getCategories(): Category[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.*, COUNT(CASE WHEN p.published = 1 THEN 1 END) as product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.name ASC`
    )
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    slug: String(r.slug),
    description: String(r.description ?? ""),
    icon: String(r.icon ?? "package"),
    sortOrder: Number(r.sort_order ?? 0),
    productCount: Number(r.product_count ?? 0),
  }));
}

export function getBrands(): Brand[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT b.*, COUNT(CASE WHEN p.published = 1 THEN 1 END) as product_count
       FROM brands b
       LEFT JOIN products p ON p.brand_id = b.id
       GROUP BY b.id
       ORDER BY b.featured DESC, b.name ASC`
    )
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    slug: String(r.slug),
    description: String(r.description ?? ""),
    country: String(r.country ?? ""),
    featured: Boolean(r.featured),
    productCount: Number(r.product_count ?? 0),
  }));
}

export function getProducts(options?: {
  includeUnpublished?: boolean;
  categorySlug?: string;
  brandSlug?: string;
  search?: string;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "featured";
}): Product[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!options?.includeUnpublished) {
    conditions.push("p.published = 1");
  }
  if (options?.categorySlug) {
    conditions.push("c.slug = ?");
    params.push(options.categorySlug);
  }
  if (options?.brandSlug) {
    conditions.push("b.slug = ?");
    params.push(options.brandSlug);
  }
  if (options?.inStockOnly) {
    conditions.push("p.in_stock = 1");
  }
  if (options?.featuredOnly) {
    conditions.push("p.featured = 1");
  }
  if (options?.maxPrice && options.maxPrice > 0) {
    conditions.push("p.price <= ?");
    params.push(options.maxPrice);
  }
  if (options?.search) {
    const q = `%${options.search.trim()}%`;
    conditions.push("(p.name LIKE ? OR b.name LIKE ? OR c.name LIKE ? OR p.subtitle LIKE ?)");
    params.push(q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBy = "ORDER BY p.created_at DESC";
  if (options?.sort === "price-asc") orderBy = "ORDER BY p.price ASC";
  else if (options?.sort === "price-desc") orderBy = "ORDER BY p.price DESC";
  else if (options?.sort === "featured") orderBy = "ORDER BY p.featured DESC, p.bestseller DESC, p.updated_at DESC";

  const rows = db
    .prepare(
      `SELECT p.*, b.name as brand_name, b.slug as brand_slug, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ${orderBy}`
    )
    .all(...params);

  return rows.map(mapProductRow);
}

export function getProductBySlug(slug: string, includeUnpublished = false): Product | null {
  const db = getDb();
  const extra = includeUnpublished ? "" : "AND p.published = 1";
  const row = db
    .prepare(
      `SELECT p.*, b.name as brand_name, b.slug as brand_slug, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? ${extra}`
    )
    .get(slug);

  return row ? mapProductRow(row) : null;
}

export function getProductById(id: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, b.name as brand_name, b.slug as brand_slug, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`
    )
    .get(id);

  return row ? mapProductRow(row) : null;
}

export function getRecommendedProducts(product: Product): Product[] {
  const db = getDb();
  if (product.recommendedIds.length > 0) {
    const placeholders = product.recommendedIds.map(() => "?").join(", ");
    const rows = db
      .prepare(
        `SELECT p.*, b.name as brand_name, b.slug as brand_slug, c.name as category_name, c.slug as category_slug
         FROM products p
         JOIN brands b ON b.id = p.brand_id
         JOIN categories c ON c.id = p.category_id
         WHERE p.id IN (${placeholders}) AND p.published = 1`
      )
      .all(...product.recommendedIds);
    if (rows.length > 0) return rows.map(mapProductRow);
  }

  const fallback = db
    .prepare(
      `SELECT p.*, b.name as brand_name, b.slug as brand_slug, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.id != ? AND p.published = 1
       ORDER BY (p.category_id = ?) DESC, p.featured DESC
       LIMIT 4`
    )
    .all(product.id, product.categoryId);

  return fallback.map(mapProductRow);
}

export function getStoreSettings(): StoreSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM store_settings").all();
  const map = new Map<string, string>();
  for (const r of rows) {
    map.set(String(r.key), String(r.value));
  }

  let reviews: StoreReview[] = [];
  try {
    reviews = JSON.parse(map.get("reviews") ?? "[]") as StoreReview[];
  } catch {
    reviews = [];
  }

  return {
    storeName: map.get("storeName") ?? "Protein Hub",
    tagline: map.get("tagline") ?? "Sports Nutrition & Supplements",
    heroHeadline: map.get("heroHeadline") ?? "FUEL YOUR NEXT LEVEL.",
    heroSubheadline:
      map.get("heroSubheadline") ??
      "Discover top supplements, trusted brands and everything you need for your fitness journey.",
    announcementBhopal: map.get("announcementBhopal") ?? "Same-Day Delivery Across Bhopal",
    announcementIndia: map.get("announcementIndia") ?? "All-India Delivery Available",
    whatsappNumber: map.get("whatsappNumber") ?? "919826012345",
    phone: map.get("phone") ?? "+91 98260 12345",
    email: map.get("email") ?? "hello@proteinhubbhopal.in",
    address:
      map.get("address") ??
      "Shop 14, Ground Floor, MP Nagar Zone II, Bhopal, Madhya Pradesh 462011",
    mapLink: map.get("mapLink") ?? "https://maps.google.com/?q=MP+Nagar+Zone+II+Bhopal",
    openingHours: map.get("openingHours") ?? "Mon – Sun: 10:00 AM – 9:30 PM",
    deliveryInfo:
      map.get("deliveryInfo") ??
      "Same-day delivery across Bhopal and pan-India courier shipping.",
    reviews,
  };
}

export function upsertProduct(input: Omit<Product, "createdAt" | "updatedAt"> & { id?: string }): Product {
  const db = getDb();
  const now = new Date().toISOString();
  const id = input.id && input.id.trim() ? input.id.trim() : `prod-${Date.now()}`;
  const existing = getProductById(id);

  if (existing) {
    db.prepare(`
      UPDATE products SET
        name = ?, slug = ?, subtitle = ?, description = ?, brand_id = ?, category_id = ?,
        price = ?, compare_price = ?, images = ?, variants = ?, highlights = ?,
        nutritional_info = ?, how_to_use = ?, in_stock = ?, published = ?,
        featured = ?, bestseller = ?, recommended_ids = ?, updated_at = ?
      WHERE id = ?
    `).run(
      input.name,
      input.slug,
      input.subtitle,
      input.description,
      input.brandId,
      input.categoryId,
      input.price,
      input.comparePrice ?? null,
      JSON.stringify(input.images),
      JSON.stringify(input.variants),
      JSON.stringify(input.highlights),
      JSON.stringify(input.nutritionalInfo),
      input.howToUse,
      input.inStock ? 1 : 0,
      input.published ? 1 : 0,
      input.featured ? 1 : 0,
      input.bestseller ? 1 : 0,
      JSON.stringify(input.recommendedIds ?? []),
      now,
      id
    );
  } else {
    db.prepare(`
      INSERT INTO products (
        id, name, slug, subtitle, description, brand_id, category_id,
        price, compare_price, images, variants, highlights, nutritional_info,
        how_to_use, in_stock, published, featured, bestseller, recommended_ids,
        updated_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.name,
      input.slug,
      input.subtitle,
      input.description,
      input.brandId,
      input.categoryId,
      input.price,
      input.comparePrice ?? null,
      JSON.stringify(input.images),
      JSON.stringify(input.variants),
      JSON.stringify(input.highlights),
      JSON.stringify(input.nutritionalInfo),
      input.howToUse,
      input.inStock ? 1 : 0,
      input.published ? 1 : 0,
      input.featured ? 1 : 0,
      input.bestseller ? 1 : 0,
      JSON.stringify(input.recommendedIds ?? []),
      now,
      now
    );
  }

  return getProductById(id)!;
}

export function deleteProduct(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return res.changes > 0;
}

export function upsertCategory(input: Omit<Category, "productCount">): Category {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM categories WHERE id = ?").get(input.id);
  if (existing) {
    db.prepare(
      "UPDATE categories SET name = ?, slug = ?, description = ?, icon = ?, sort_order = ? WHERE id = ?"
    ).run(input.name, input.slug, input.description, input.icon, input.sortOrder, input.id);
  } else {
    db.prepare(
      "INSERT INTO categories (id, name, slug, description, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(input.id, input.name, input.slug, input.description, input.icon, input.sortOrder);
  }
  return getCategories().find((c) => c.id === input.id)!;
}

export function upsertBrand(input: Omit<Brand, "productCount">): Brand {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM brands WHERE id = ?").get(input.id);
  if (existing) {
    db.prepare(
      "UPDATE brands SET name = ?, slug = ?, description = ?, country = ?, featured = ? WHERE id = ?"
    ).run(input.name, input.slug, input.description, input.country, input.featured ? 1 : 0, input.id);
  } else {
    db.prepare(
      "INSERT INTO brands (id, name, slug, description, country, featured) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(input.id, input.name, input.slug, input.description, input.country, input.featured ? 1 : 0);
  }
  return getBrands().find((b) => b.id === input.id)!;
}

export function updateStoreSettings(partial: Partial<StoreSettings>): StoreSettings {
  const db = getDb();
  const upsert = db.prepare(
    "INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  for (const [key, val] of Object.entries(partial)) {
    if (val === undefined) continue;
    if (key === "reviews") {
      upsert.run(key, JSON.stringify(val));
    } else {
      upsert.run(key, String(val));
    }
  }
  return getStoreSettings();
}

export function createEnquiry(
  input: Omit<EnquiryRecord, "id" | "createdAt">
): EnquiryRecord {
  const db = getDb();
  const id = `enq-${Date.now()}`;
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO enquiries (id, customer_name, phone, city, delivery_type, address, items_summary, subtotal, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.customerName,
    input.phone,
    input.city,
    input.deliveryType,
    input.address,
    input.itemsSummary,
    input.subtotal,
    createdAt
  );
  return { id, ...input, createdAt };
}

export function getEnquiries(): EnquiryRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 100")
    .all();
  return rows.map((r) => ({
    id: String(r.id),
    customerName: String(r.customer_name),
    phone: String(r.phone),
    city: String(r.city),
    deliveryType: String(r.delivery_type),
    address: String(r.address),
    itemsSummary: String(r.items_summary),
    subtotal: Number(r.subtotal),
    createdAt: String(r.created_at),
  }));
}
