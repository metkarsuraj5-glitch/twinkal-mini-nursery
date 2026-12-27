import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  removeStorageImagesAdmin,
  saveProductAdmin,
  uploadProductImageAdmin,
} from '../../services/catalogService';
import { validateImageFile } from '../../lib/imageUtils';
import type {
  AvailabilityStatus,
  Product,
  ProductCategory,
  ProductImage,
} from '../../types';

interface PendingImage {
  id: string;
  file: File;
  previewUrl: string;
}

type GalleryEntry =
  | { kind: 'existing'; key: string; data: ProductImage }
  | { kind: 'pending'; key: string; data: PendingImage };

interface ProductFormModalProps {
  isOpen: boolean;
  product: Product | null;
  categories: ProductCategory[];
  onClose: () => void;
  onSaved: (product: Product, isEdit: boolean) => void;
}

export function ProductFormModal({
  isOpen,
  product,
  categories,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameMr, setNameMr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descMr, setDescMr] = useState('');
  const [priceText, setPriceText] = useState('');
  const [availability, setAvailability] =
    useState<AvailabilityStatus>('in_stock');
  const [isPublished, setIsPublished] = useState(true);
  const [gallery, setGallery] = useState<GalleryEntry[]>([]);
  const [removedPaths, setRemovedPaths] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setUploadProgress(null);
    setRemovedPaths([]);

    if (product) {
      setCategoryId(product.category_id);
      setNameEn(product.name_en);
      setNameMr(product.name_mr);
      setDescEn(product.description_en);
      setDescMr(product.description_mr);
      setPriceText(product.price !== null ? String(product.price) : '');
      setAvailability(product.availability);
      setIsPublished(product.is_published);
      setGallery(
        product.images.map((img, idx) => ({
          kind: 'existing',
          key: `existing-${idx}-${img.path || img.url}`,
          data: img,
        }))
      );
    } else {
      setCategoryId(categories[0]?.id ?? '');
      setNameEn('');
      setNameMr('');
      setDescEn('');
      setDescMr('');
      setPriceText('');
      setAvailability('in_stock');
      setIsPublished(true);
      setGallery([]);
    }
  }, [isOpen, product, categories]);

  // Clean up object URLs on unmount/close
  useEffect(() => {
    return () => {
      gallery.forEach((entry) => {
        if (entry.kind === 'pending') {
          URL.revokeObjectURL(entry.data.previewUrl);
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isOpen) return null;

  const handleFileChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const nextEntries: GalleryEntry[] = [];
    for (const file of Array.from(files)) {
      const validationMsg = validateImageFile(file);
      if (validationMsg) {
        setError(validationMsg);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      nextEntries.push({
        kind: 'pending',
        key: `pending-${id}`,
        data: { id, file, previewUrl },
      });
    }

    if (nextEntries.length > 0) {
      setGallery((prev) => [...prev, ...nextEntries]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeEntry = (entry: GalleryEntry) => {
    setGallery((prev) => prev.filter((item) => item.key !== entry.key));
    if (entry.kind === 'existing' && entry.data.path) {
      setRemovedPaths((prev) => [...prev, entry.data.path]);
    } else if (entry.kind === 'pending') {
      URL.revokeObjectURL(entry.data.previewUrl);
    }
  };

  const moveEntry = (index: number, direction: -1 | 1) => {
    setGallery((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const makePrimary = (index: number) => {
    if (index === 0) return;
    setGallery((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.unshift(item);
      return copy;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!categoryId) {
      setError('Please select a product category.');
      return;
    }
    if (!nameEn.trim() || !nameMr.trim()) {
      setError('Please enter both English and Marathi product names.');
      return;
    }

    let parsedPrice: number | null = null;
    if (priceText.trim().length > 0) {
      const num = Number(priceText.trim());
      if (Number.isNaN(num) || num < 0) {
        setError('Price must be a valid positive number, or leave blank.');
        return;
      }
      parsedPrice = num;
    }

    setSaving(true);
    const newlyUploadedPaths: string[] = [];

    try {
      const folderKey =
        product?.id ||
        (typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `item-${Date.now()}`);

      const finalImages: ProductImage[] = [];
      const pendingCount = gallery.filter((g) => g.kind === 'pending').length;
      let uploadedCount = 0;

      for (const entry of gallery) {
        if (entry.kind === 'existing') {
          finalImages.push(entry.data);
        } else {
          uploadedCount++;
          setUploadProgress(
            `Compressing & uploading photo ${uploadedCount} of ${pendingCount}...`
          );
          const uploaded = await uploadProductImageAdmin(
            entry.data.file,
            folderKey,
            nameEn.trim(),
            nameMr.trim()
          );
          newlyUploadedPaths.push(uploaded.path);
          finalImages.push(uploaded);
        }
      }

      setUploadProgress('Saving product details...');

      const saved = await saveProductAdmin({
        id: product?.id,
        existingSlug: product?.slug,
        category_id: categoryId,
        name_en: nameEn,
        name_mr: nameMr,
        description_en: descEn,
        description_mr: descMr,
        price: parsedPrice,
        availability,
        images: finalImages,
        is_published: isPublished,
      });

      // Clean up removed old images ONLY after DB update succeeds
      if (removedPaths.length > 0) {
        await removeStorageImagesAdmin(removedPaths);
      }

      // Release preview blob URLs
      gallery.forEach((entry) => {
        if (entry.kind === 'pending') {
          URL.revokeObjectURL(entry.data.previewUrl);
        }
      });

      onSaved(saved, Boolean(product));
    } catch (err) {
      // Roll back newly uploaded images if DB save failed
      if (newlyUploadedPaths.length > 0) {
        await removeStorageImagesAdmin(newlyUploadedPaths);
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save product. Please try again.'
      );
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-forest-950/70 p-3 backdrop-blur-sm sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={() => !saving && onClose()}
    >
      <div
        className="relative my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-cream-200 bg-cream-50 p-5 shadow-2xl sm:p-8 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-cream-200 pb-4">
          <div>
            <h2
              id="product-form-title"
              className="font-display text-2xl font-bold text-forest-950 sm:text-3xl"
            >
              {product ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="mt-0.5 text-xs text-bark-500">
              Fill in English &amp; Marathi details. Photos are compressed
              automatically for Supabase Free Plan storage.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-bark-500 transition hover:bg-cream-200 hover:text-forest-950 disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Category & Availability */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pf-category"
                className="block text-sm font-semibold text-forest-950"
              >
                Category *
              </label>
              <select
                id="pf-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={saving}
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_en} / {cat.name_mr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="pf-availability"
                className="block text-sm font-semibold text-forest-950"
              >
                Availability *
              </label>
              <select
                id="pf-availability"
                value={availability}
                onChange={(e) =>
                  setAvailability(e.target.value as AvailabilityStatus)
                }
                disabled={saving}
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              >
                <option value="in_stock">In Stock / उपलब्ध</option>
                <option value="limited">
                  Limited Availability / मर्यादित उपलब्धता
                </option>
                <option value="on_order">
                  Available on Order / ऑर्डरनुसार उपलब्ध
                </option>
                <option value="out_of_stock">
                  Currently Unavailable / सध्या उपलब्ध नाही
                </option>
              </select>
            </div>
          </div>

          {/* Names */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pf-name-en"
                className="block text-sm font-semibold text-forest-950"
              >
                Product Name (English) *
              </label>
              <input
                id="pf-name-en"
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                disabled={saving}
                placeholder="e.g. Red Hibiscus Plant"
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pf-name-mr"
                className="block text-sm font-semibold text-forest-950"
              >
                Product Name (मराठी) *
              </label>
              <input
                id="pf-name-mr"
                type="text"
                required
                value={nameMr}
                onChange={(e) => setNameMr(e.target.value)}
                disabled={saving}
                placeholder="उदा. लाल जास्वंदाचे रोप"
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Descriptions */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pf-desc-en"
                className="block text-sm font-semibold text-forest-950"
              >
                Description (English)
              </label>
              <textarea
                id="pf-desc-en"
                rows={4}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                disabled={saving}
                placeholder="Plant care, sunlight, pot details..."
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pf-desc-mr"
                className="block text-sm font-semibold text-forest-950"
              >
                Description (मराठी)
              </label>
              <textarea
                id="pf-desc-mr"
                rows={4}
                value={descMr}
                onChange={(e) => setDescMr(e.target.value)}
                disabled={saving}
                placeholder="रोपाची काळजी, सूर्यप्रकाश, कुंडीची माहिती..."
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Optional Price & Publish Switch */}
          <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
            <div>
              <label
                htmlFor="pf-price"
                className="block text-sm font-semibold text-forest-950"
              >
                Price in ₹ (Optional)
              </label>
              <input
                id="pf-price"
                type="number"
                min="0"
                step="0.01"
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                disabled={saving}
                placeholder="Leave blank for Price on enquiry"
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-cream-300 bg-white px-4 py-2.5">
              <div>
                <p className="text-sm font-semibold text-forest-950">
                  Publish on website
                </p>
                <p className="text-xs text-bark-500">
                  {isPublished
                    ? 'Visible to all customers'
                    : 'Hidden draft (admin only)'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                disabled={saving}
                className="h-5 w-5 accent-forest-800"
              />
            </label>
          </div>

          {/* Multiple Photo Upload + Previews */}
          <div className="rounded-2xl border border-dashed border-leaf-400 bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-forest-950">
                  Product Photographs ({gallery.length})
                </h3>
                <p className="text-xs text-bark-500">
                  Upload from phone camera/gallery or computer. First image is
                  the main cover photo.
                </p>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  disabled={saving}
                  onChange={(e) => handleFileChange(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full bg-leaf-100 px-4 py-2 text-xs font-semibold text-forest-900 transition hover:bg-forest-900 hover:text-white disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" />
                  <span>Add Photos</span>
                </button>
              </div>
            </div>

            {gallery.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {gallery.map((entry, idx) => {
                  const src =
                    entry.kind === 'existing'
                      ? entry.data.url
                      : entry.data.previewUrl;
                  return (
                    <div
                      key={entry.key}
                      className="group relative overflow-hidden rounded-2xl border border-cream-300 bg-cream-100"
                    >
                      <img
                        src={src}
                        alt={`Preview ${idx + 1}`}
                        className="aspect-square w-full object-cover"
                      />

                      {idx === 0 && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-forest-900/90 px-2 py-0.5 text-[10px] font-semibold text-leaf-200">
                          <Star className="h-3 w-3 fill-current" />
                          Cover
                        </span>
                      )}

                      {entry.kind === 'pending' && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                          New
                        </span>
                      )}

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => removeEntry(entry)}
                        aria-label="Remove photo"
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600/90 text-white shadow-sm transition hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex items-center justify-between bg-white/95 px-2 py-1.5 text-[11px]">
                        <button
                          type="button"
                          disabled={saving || idx === 0}
                          onClick={() => moveEntry(idx, -1)}
                          aria-label="Move left"
                          className="rounded p-1 text-bark-700 hover:bg-cream-200 disabled:opacity-30"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        {idx !== 0 && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => makePrimary(idx)}
                            className="font-semibold text-forest-700 hover:text-forest-950"
                          >
                            Set cover
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={saving || idx === gallery.length - 1}
                          onClick={() => moveEntry(idx, 1)}
                          aria-label="Move right"
                          className="rounded p-1 text-bark-700 hover:bg-cream-200 disabled:opacity-30"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {uploadProgress && (
            <div className="flex items-center gap-2 rounded-2xl bg-leaf-50 px-4 py-2.5 text-xs font-semibold text-forest-900">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{uploadProgress}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-cream-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-full border border-cream-300 bg-white px-6 py-2.5 text-sm font-semibold text-bark-700 transition hover:bg-cream-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-900 px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{product ? 'Save Changes' : 'Save Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
