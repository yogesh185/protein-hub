export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
  productCount?: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  country: string;
  featured: boolean;
  productCount?: number;
}

export interface ProductVariant {
  id: string;
  size: string;
  flavour: string;
  price: number;
  comparePrice?: number;
  inStock: boolean;
}

export interface ProductHighlight {
  label: string;
  value: string;
}

export interface NutritionRow {
  nutrient: string;
  amount: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  brandId: string;
  brandName?: string;
  brandSlug?: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  price: number;
  comparePrice?: number;
  images: string[];
  variants: ProductVariant[];
  highlights: ProductHighlight[];
  nutritionalInfo: NutritionRow[];
  howToUse: string;
  inStock: boolean;
  published: boolean;
  featured: boolean;
  bestseller: boolean;
  recommendedIds: string[];
  updatedAt: string;
  createdAt: string;
}

export interface StoreReview {
  id: string;
  author: string;
  rating: number;
  quote: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  announcementBhopal: string;
  announcementIndia: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  mapLink: string;
  openingHours: string;
  deliveryInfo: string;
  reviews: StoreReview[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brandName: string;
  image: string;
  variantId: string;
  size: string;
  flavour: string;
  price: number;
  quantity: number;
}

export interface EnquiryCustomerDetails {
  fullName: string;
  phone: string;
  city: string;
  areaOrPin: string;
  deliveryType: "bhopal-local" | "bhopal-pickup" | "pan-india";
  address: string;
  notes: string;
}

export interface EnquiryRecord {
  id: string;
  customerName: string;
  phone: string;
  city: string;
  deliveryType: string;
  address: string;
  itemsSummary: string;
  subtotal: number;
  createdAt: string;
}

