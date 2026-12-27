export type Language = 'en' | 'mr';

export type AvailabilityStatus =
  | 'in_stock'
  | 'limited'
  | 'out_of_stock'
  | 'on_order';

export interface ProductImage {
  path: string;
  url: string;
  alt_en?: string;
  alt_mr?: string;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name_en: string;
  name_mr: string;
  description_en: string;
  description_mr: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  category_id: string;
  slug: string;
  name_en: string;
  name_mr: string;
  description_en: string;
  description_mr: string;
  price: number | null;
  availability: AvailabilityStatus;
  images: ProductImage[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
  category?: ProductCategory | null;
}

export interface WhatsAppContact {
  id: string;
  name_en: string;
  name_mr: string;
  whatsapp_number: string; // normalized digits only, e.g. '919529445737'
  is_active: boolean;
  is_default: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}
