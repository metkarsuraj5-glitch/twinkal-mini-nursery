import {
  CATEGORY_FALLBACK_IMAGE,
  DEFAULT_CATEGORIES,
  STORAGE_BUCKET,
} from '../constants';
import {
  compressImageForUpload,
  getExtensionFromBlob,
  validateImageFile,
} from '../lib/imageUtils';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { slugify } from '../lib/whatsapp';
import type {
  AvailabilityStatus,
  Product,
  ProductCategory,
  ProductImage,
} from '../types';

function normalizeImages(raw: unknown): ProductImage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Record<string, unknown>).url === 'string'
    )
    .map((item) => ({
      path: typeof item.path === 'string' ? item.path : '',
      url: String(item.url),
      alt_en: typeof item.alt_en === 'string' ? item.alt_en : undefined,
      alt_mr: typeof item.alt_mr === 'string' ? item.alt_mr : undefined,
    }));
}

function normalizeProduct(row: Record<string, unknown>): Product {
  const categoryObj =
    row.category && typeof row.category === 'object'
      ? (row.category as ProductCategory)
      : null;
  return {
    id: String(row.id),
    category_id: String(row.category_id),
    slug: String(row.slug),
    name_en: String(row.name_en),
    name_mr: String(row.name_mr),
    description_en: String(row.description_en ?? ''),
    description_mr: String(row.description_mr ?? ''),
    price:
      row.price === null || row.price === undefined || row.price === ''
        ? null
        : Number(row.price),
    availability: (row.availability as AvailabilityStatus) ?? 'in_stock',
    images: normalizeImages(row.images),
    is_published: Boolean(row.is_published),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
    category: categoryObj,
  };
}

export function getCategoryImage(category: ProductCategory): string {
  if (category.image_url && category.image_url.trim().length > 0) {
    return category.image_url;
  }
  return (
    CATEGORY_FALLBACK_IMAGE[category.slug] ?? '/images/cat-other-plants.jpg'
  );
}

export async function fetchPublicCategories(): Promise<{
  categories: ProductCategory[];
  fromSupabase: boolean;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      categories: DEFAULT_CATEGORIES,
      fromSupabase: false,
      error: null,
    };
  }

  const { data, error } = await supabase
    .from('product_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name_en', { ascending: true });

  if (error) {
    return {
      categories: DEFAULT_CATEGORIES,
      fromSupabase: false,
      error: error.message,
    };
  }

  return {
    categories: (data as ProductCategory[]) ?? [],
    fromSupabase: true,
    error: null,
  };
}

export async function fetchPublicProducts(): Promise<{
  products: Product[];
  fromSupabase: boolean;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      products: [],
      fromSupabase: false,
      error: null,
    };
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      id,
      category_id,
      slug,
      name_en,
      name_mr,
      description_en,
      description_mr,
      price,
      availability,
      images,
      is_published,
      created_at,
      updated_at,
      category:product_categories (
        id,
        slug,
        name_en,
        name_mr,
        description_en,
        description_mr,
        image_url,
        sort_order,
        is_active
      )
    `
    )
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) {
    return { products: [], fromSupabase: false, error: error.message };
  }

  const normalized = (data ?? []).map((row) =>
    normalizeProduct(row as unknown as Record<string, unknown>)
  );

  return { products: normalized, fromSupabase: true, error: null };
}

/* ==================== ADMIN OPERATIONS (PROTECTED BY RLS) ==================== */

export async function fetchAllCategoriesAdmin(): Promise<ProductCategory[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('product_categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name_en', { ascending: true });

  if (error) throw new Error(error.message);
  return (data as ProductCategory[]) ?? [];
}

export async function saveCategoryAdmin(
  payload: Omit<ProductCategory, 'id' | 'created_at' | 'updated_at'> & {
    id?: string;
  }
): Promise<ProductCategory> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const slug =
    payload.slug.trim().length > 0
      ? slugify(payload.slug)
      : slugify(payload.name_en) || `category-${Date.now()}`;

  const dbPayload = {
    slug,
    name_en: payload.name_en.trim(),
    name_mr: payload.name_mr.trim(),
    description_en: payload.description_en.trim(),
    description_mr: payload.description_mr.trim(),
    image_url: payload.image_url?.trim() || null,
    sort_order: Number(payload.sort_order) || 0,
    is_active: Boolean(payload.is_active),
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from('product_categories')
      .update(dbPayload)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProductCategory;
  }

  const { data, error } = await supabase
    .from('product_categories')
    .insert(dbPayload)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ProductCategory;
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('product_categories')
    .delete()
    .eq('id', categoryId);
  if (error) throw new Error(error.message);
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('products')
    .select(
      `
      id,
      category_id,
      slug,
      name_en,
      name_mr,
      description_en,
      description_mr,
      price,
      availability,
      images,
      is_published,
      created_at,
      updated_at,
      category:product_categories (
        id,
        slug,
        name_en,
        name_mr,
        description_en,
        description_mr,
        image_url,
        sort_order,
        is_active
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) =>
    normalizeProduct(row as unknown as Record<string, unknown>)
  );
}

export async function uploadProductImageAdmin(
  file: File,
  folderKey: string,
  altEn?: string,
  altMr?: string
): Promise<ProductImage> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const compressedBlob = await compressImageForUpload(file);
  const ext = getExtensionFromBlob(compressedBlob);
  const uniqueName =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `products/${folderKey}/${uniqueName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, compressedBlob, {
      contentType: compressedBlob.type || file.type || 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: publicData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(path);

  return {
    path,
    url: publicData.publicUrl,
    alt_en: altEn,
    alt_mr: altMr,
  };
}

export async function removeStorageImagesAdmin(paths: string[]): Promise<void> {
  if (!supabase) return;
  const cleanPaths = paths.filter((p) => p && p.trim().length > 0);
  if (cleanPaths.length === 0) return;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove(cleanPaths);
  if (error) {
    // Log silently so product updates/deletes report cleanly if image already gone
    console.warn('Storage image cleanup warning:', error.message);
  }
}

export interface SaveProductInput {
  id?: string;
  category_id: string;
  name_en: string;
  name_mr: string;
  description_en: string;
  description_mr: string;
  price: number | null;
  availability: AvailabilityStatus;
  images: ProductImage[];
  is_published: boolean;
  existingSlug?: string;
}

export async function saveProductAdmin(
  input: SaveProductInput
): Promise<Product> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const baseSlug = slugify(input.name_en) || 'plant';
  const slug =
    input.id && input.existingSlug
      ? input.existingSlug
      : `${baseSlug}-${Math.random().toString(36).slice(2, 7)}`;

  const payload = {
    category_id: input.category_id,
    slug,
    name_en: input.name_en.trim(),
    name_mr: input.name_mr.trim(),
    description_en: input.description_en.trim(),
    description_mr: input.description_mr.trim(),
    price: input.price,
    availability: input.availability,
    images: input.images,
    is_published: input.is_published,
  };

  if (input.id) {
    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', input.id)
      .select(
        `
        *,
        category:product_categories (*)
      `
      )
      .single();
    if (error) throw new Error(error.message);
    return normalizeProduct(data as unknown as Record<string, unknown>);
  }

  const { data, error } = await supabase
    .from('products')
    .insert(payload)
    .select(
      `
      *,
      category:product_categories (*)
    `
    )
    .single();
  if (error) throw new Error(error.message);
  return normalizeProduct(data as unknown as Record<string, unknown>);
}

export async function deleteProductAdmin(product: Product): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', product.id);
  if (error) throw new Error(error.message);

  const imagePaths = product.images.map((img) => img.path).filter(Boolean);
  if (imagePaths.length > 0) {
    await removeStorageImagesAdmin(imagePaths);
  }
}
