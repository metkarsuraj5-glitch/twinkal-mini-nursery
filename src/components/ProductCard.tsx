import { Eye, Images, MessageCircle, Sprout } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { formatPrice } from '../lib/whatsapp';
import { getCategoryImage } from '../services/catalogService';
import type { AvailabilityStatus, Product } from '../types';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onEnquire: (product: Product) => void;
}

export function getAvailabilityStyle(status: AvailabilityStatus): string {
  switch (status) {
    case 'in_stock':
      return 'bg-leaf-100 text-forest-900 border-leaf-300/80';
    case 'limited':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'out_of_stock':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'on_order':
      return 'bg-sky-50 text-sky-800 border-sky-200';
  }
}

export function ProductCard({
  product,
  onViewDetails,
  onEnquire,
}: ProductCardProps) {
  const { language, t } = useLanguage();

  const name = language === 'mr' ? product.name_mr : product.name_en;
  const description =
    language === 'mr' ? product.description_mr : product.description_en;
  const categoryName = product.category
    ? language === 'mr'
      ? product.category.name_mr
      : product.category.name_en
    : '';
  const primaryImage =
    product.images[0]?.url ||
    (product.category ? getCategoryImage(product.category) : '');
  const formattedPrice = formatPrice(product.price);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-leaf-300 hover:shadow-xl hover:shadow-forest-950/8">
      {/* Photo */}
      <div
        className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-cream-200"
        onClick={() => onViewDetails(product)}
      >
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-leaf-50 text-forest-600">
            <Sprout className="h-12 w-12 opacity-60" />
          </div>
        )}

        {/* Availability Badge */}
        <span
          className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm ${getAvailabilityStyle(
            product.availability
          )}`}
        >
          {t.availability[product.availability]}
        </span>

        {/* Photo count badge */}
        {product.images.length > 1 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-forest-950/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <Images className="h-3.5 w-3.5" />
            {t.catalogue.photosCount(product.images.length)}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {categoryName && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-700">
            {categoryName}
          </p>
        )}

        <h3 className="mt-1.5 font-display text-xl font-bold leading-snug text-forest-950">
          {name}
        </h3>

        {description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-bark-500">
            {description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <p className="text-base font-bold text-forest-900">
            {formattedPrice || (
              <span className="text-sm font-medium text-forest-700">
                {t.catalogue.priceOnEnquiry}
              </span>
            )}
          </p>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-xs font-semibold text-forest-900 transition hover:border-forest-700 hover:bg-leaf-50"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t.catalogue.viewDetails}</span>
            </button>

            <button
              type="button"
              onClick={() => onEnquire(product)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-forest-900 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-800"
            >
              <MessageCircle className="h-3.5 w-3.5 text-leaf-300" />
              <span>{t.nav.enquire}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
