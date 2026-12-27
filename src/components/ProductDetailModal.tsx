import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
  Sprout,
  Star,
  X,
} from 'lucide-react';
import { useContacts } from '../contexts/ContactsContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import {
  buildTelHref,
  formatPhoneDisplay,
  formatPrice,
  getContactDisplayName,
  openWhatsApp,
} from '../lib/whatsapp';
import { getCategoryImage } from '../services/catalogService';
import type { Product, WhatsAppContact } from '../types';
import { getAvailabilityStyle } from './ProductCard';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
}: ProductDetailModalProps) {
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const { contacts, defaultContact } = useContacts();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    if (
      !selectedContactId ||
      !contacts.some((c) => c.id === selectedContactId)
    ) {
      setSelectedContactId(defaultContact?.id ?? null);
    }
  }, [product, contacts, defaultContact, selectedContactId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (product.images.length > 1) {
        if (e.key === 'ArrowRight') {
          setActiveIndex((prev) => (prev + 1) % product.images.length);
        } else if (e.key === 'ArrowLeft') {
          setActiveIndex(
            (prev) => (prev - 1 + product.images.length) % product.images.length
          );
        }
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const selectedContact: WhatsAppContact | null =
    contacts.find((c) => c.id === selectedContactId) ?? defaultContact;
  const telHref = buildTelHref(selectedContact);

  const name = language === 'mr' ? product.name_mr : product.name_en;
  const description =
    language === 'mr' ? product.description_mr : product.description_en;
  const categoryName = product.category
    ? language === 'mr'
      ? product.category.name_mr
      : product.category.name_en
    : '';
  const fallbackImage = product.category
    ? getCategoryImage(product.category)
    : '';
  const galleryImages =
    product.images.length > 0
      ? product.images.map((img) => img.url)
      : fallbackImage
        ? [fallbackImage]
        : [];
  const currentImage = galleryImages[activeIndex] ?? galleryImages[0] ?? '';
  const formattedPrice = formatPrice(product.price);

  const handleWhatsApp = () => {
    if (!selectedContact) {
      showToast(t.common.noActiveContacts, 'error');
      return;
    }
    const opened = openWhatsApp(selectedContact, language, name);
    if (!opened) {
      showToast(t.common.invalidWhatsAppLink, 'error');
      return;
    }
    showToast(t.common.whatsappOpened, 'success');
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-forest-950/70 p-3 backdrop-blur-sm sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto grid max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-cream-200 bg-cream-50 shadow-2xl md:grid-cols-12 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.catalogue.closeModal}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-cream-200 bg-white/95 text-bark-700 shadow-sm transition hover:bg-cream-100 hover:text-forest-950"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left: Image Gallery */}
        <div className="flex flex-col bg-cream-200/70 md:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-200 md:aspect-auto md:flex-1">
            {currentImage ? (
              <img
                src={currentImage}
                alt={name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] w-full items-center justify-center bg-leaf-50 text-forest-700">
                <Sprout className="h-16 w-16 opacity-60" />
              </div>
            )}

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (prev) =>
                        (prev - 1 + galleryImages.length) % galleryImages.length
                    )
                  }
                  aria-label={t.catalogue.prevPhoto}
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-forest-950 shadow-md transition hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % galleryImages.length)
                  }
                  aria-label={t.catalogue.nextPhoto}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-forest-950 shadow-md transition hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto border-t border-cream-300/70 bg-cream-100 p-3">
              {galleryImages.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeIndex === idx
                      ? 'border-forest-800 ring-2 ring-leaf-300'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${name} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & WhatsApp Enquiry */}
        <div className="flex flex-col overflow-y-auto p-6 sm:p-7 md:col-span-6">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            {categoryName && (
              <span className="rounded-full bg-leaf-100 px-3 py-1 text-xs font-semibold text-forest-900">
                {categoryName}
              </span>
            )}
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${getAvailabilityStyle(
                product.availability
              )}`}
            >
              {t.availability[product.availability]}
            </span>
          </div>

          <h2
            id="product-detail-title"
            className="mt-4 font-display text-3xl font-bold leading-tight text-forest-950"
          >
            {name}
          </h2>

          <div className="mt-4 flex items-baseline gap-2 border-b border-cream-200 pb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-bark-500">
              {t.catalogue.priceHeading}:
            </span>
            <span className="text-xl font-bold text-forest-900">
              {formattedPrice || t.catalogue.priceOnEnquiry}
            </span>
          </div>

          {description && (
            <div className="mt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-bark-500">
                {t.catalogue.descriptionHeading}
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-bark-700 sm:text-base">
                {description}
              </p>
            </div>
          )}

          {/* Contact Selector */}
          <div className="mt-6 rounded-2xl border border-cream-200 bg-white p-4">
            {contacts.length === 0 ? (
              <div className="flex items-start gap-2 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>{t.common.noActiveContacts}</span>
              </div>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-wider text-bark-500">
                  {t.catalogue.selectContact}
                </p>
                <div className="mt-2.5 grid max-h-40 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {contacts.map((person) => {
                    const active = selectedContact?.id === person.id;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => setSelectedContactId(person.id)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          active
                            ? 'border-forest-700 bg-leaf-50 ring-1 ring-forest-700/20'
                            : 'border-cream-300 bg-cream-50 hover:border-leaf-400'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-semibold text-forest-950">
                            {getContactDisplayName(person, language)}
                          </p>
                          {person.is_default && (
                            <Star className="h-3 w-3 shrink-0 fill-forest-700 text-forest-700" />
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-bark-500">
                          {formatPhoneDisplay(person.whatsapp_number)}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
                  >
                    <MessageCircle className="h-4 w-4 text-leaf-300" />
                    <span>{t.catalogue.sendOnWhatsApp}</span>
                  </button>
                  {telHref && (
                    <a
                      href={telHref}
                      className="flex items-center justify-center gap-2 rounded-full border border-cream-300 bg-white px-4 py-3 text-sm font-semibold text-forest-900 transition hover:bg-cream-100"
                    >
                      <Phone className="h-4 w-4" />
                      <span>{t.catalogue.callNow}</span>
                    </a>
                  )}
                </div>
              </>
            )}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-bark-500">
            {t.catalogue.productNotice}
          </p>
        </div>
      </div>
    </div>
  );
}
