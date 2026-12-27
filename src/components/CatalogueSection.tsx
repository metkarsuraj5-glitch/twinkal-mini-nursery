import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Database,
  MessageCircle,
  RefreshCw,
  Search,
  Sprout,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  fetchPublicCategories,
  fetchPublicProducts,
  getCategoryImage,
} from '../services/catalogService';
import type { Product, ProductCategory } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogueSectionProps {
  onSelectProduct: (product: Product) => void;
  onEnquireProduct: (subject: string) => void;
  externalCategorySlug?: string | null;
  onClearExternalCategory?: () => void;
}

export function CatalogueSection({
  onSelectProduct,
  onEnquireProduct,
  externalCategorySlug,
  onClearExternalCategory,
}: CatalogueSectionProps) {
  const { language, t } = useLanguage();
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    const [catResult, prodResult] = await Promise.all([
      fetchPublicCategories(),
      fetchPublicProducts(),
    ]);
    setCategories(catResult.categories);
    setProducts(prodResult.products);
    if (prodResult.error) {
      setError(prodResult.error);
    } else if (catResult.error && isSupabaseConfigured) {
      setError(catResult.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Support clicking a category shortcut from Footer
  useEffect(() => {
    if (!externalCategorySlug || categories.length === 0) return;
    const match = categories.find((c) => c.slug === externalCategorySlug);
    if (match) {
      setActiveCategoryId(match.id);
    }
    onClearExternalCategory?.();
  }, [externalCategorySlug, categories, onClearExternalCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (
        activeCategoryId !== 'all' &&
        product.category_id !== activeCategoryId
      ) {
        return false;
      }
      if (!q) return true;
      const haystacks = [
        product.name_en,
        product.name_mr,
        product.description_en,
        product.description_mr,
        product.category?.name_en ?? '',
        product.category?.name_mr ?? '',
      ];
      return haystacks.some((val) => val.toLowerCase().includes(q));
    });
  }, [products, searchQuery, activeCategoryId]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name_en.toLowerCase().includes(q) ||
        cat.name_mr.toLowerCase().includes(q) ||
        cat.description_en.toLowerCase().includes(q) ||
        cat.description_mr.toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategoryId('all');
  };

  return (
    <section id="catalogue" className="bg-cream-50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700 sm:text-sm">
            {t.catalogue.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl lg:text-5xl">
            {t.catalogue.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-bark-700">
            {t.catalogue.subtitle}
          </p>
        </div>

        {/* Category Showcase Grid (always browsable, real nursery photography, zero invented prices/stock) */}
        <div className="mt-12">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-display text-2xl font-bold text-forest-950">
                {t.catalogue.categoriesTitle}
              </h3>
              <p className="mt-1 text-sm text-bark-500">
                {t.catalogue.categoriesSubtitle}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredCategories.map((cat) => {
              const catName = language === 'mr' ? cat.name_mr : cat.name_en;
              const catDesc =
                language === 'mr' ? cat.description_mr : cat.description_en;
              const isSelected = activeCategoryId === cat.id;
              return (
                <div
                  key={cat.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-forest-950/8 ${
                    isSelected
                      ? 'border-forest-700 ring-2 ring-leaf-300/80'
                      : 'border-cream-200 hover:border-leaf-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveCategoryId((prev) =>
                        prev === cat.id ? 'all' : cat.id
                      )
                    }
                    className="relative aspect-[4/3] w-full overflow-hidden bg-cream-200 text-left"
                  >
                    <img
                      src={getCategoryImage(cat)}
                      alt={catName}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-forest-950/15 to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-2.5 left-3 right-3 font-display text-lg font-bold leading-tight text-white sm:text-xl">
                      {catName}
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="line-clamp-2 text-xs leading-relaxed text-bark-500">
                      {catDesc}
                    </p>
                    <div className="mt-auto pt-3">
                      <button
                        type="button"
                        onClick={() => onEnquireProduct(catName)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-leaf-300 bg-leaf-50 px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:bg-forest-900 hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span className="truncate">{t.nav.enquire}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-14 rounded-3xl border border-cream-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-bark-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.catalogue.searchPlaceholder}
                aria-label={t.catalogue.searchPlaceholder}
                className="w-full rounded-full border border-cream-300 bg-cream-50 py-2.5 pl-11 pr-10 text-sm text-bark-900 placeholder:text-bark-500 transition focus:border-forest-700 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t.catalogue.clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-bark-500 hover:bg-cream-200 hover:text-forest-900"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {isSupabaseConfigured && !loading && !error && products.length > 0 && (
              <p className="text-xs font-medium text-bark-500">
                {t.catalogue.showingCount(filteredProducts.length)}
              </p>
            )}
          </div>

          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label={t.catalogue.filterLabel}
          >
            <button
              type="button"
              onClick={() => setActiveCategoryId('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                activeCategoryId === 'all'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'border border-cream-300 bg-cream-50 text-bark-700 hover:border-leaf-400 hover:bg-leaf-50'
              }`}
            >
              {t.catalogue.allCategories}
            </button>
            {categories.map((cat) => {
              const active = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-forest-900 text-white shadow-sm'
                      : 'border border-cream-300 bg-cream-50 text-bark-700 hover:border-leaf-400 hover:bg-leaf-50'
                  }`}
                >
                  {language === 'mr' ? cat.name_mr : cat.name_en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Supabase Not Configured Notice (Honest — never pretends live backend works) */}
        {!isSupabaseConfigured && (
          <div className="mt-8 flex flex-col items-start gap-4 rounded-3xl border border-leaf-300/80 bg-leaf-50/70 p-6 sm:flex-row sm:items-center sm:p-7">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-900 text-leaf-200">
              <Database className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <h3 className="text-base font-bold text-forest-950">
                {t.catalogue.notConfiguredBannerTitle}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-bark-700">
                {t.catalogue.notConfiguredBannerDesc}
              </p>
            </div>
            <Link
              to="/admin/login"
              className="shrink-0 rounded-full border border-forest-800 bg-white px-5 py-2.5 text-xs font-semibold text-forest-900 transition hover:bg-forest-900 hover:text-white"
            >
              {t.catalogue.setupGuideLink}
            </Link>
          </div>
        )}

        {/* Live Products Area */}
        {isSupabaseConfigured && (
          <div className="mt-8">
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="overflow-hidden rounded-3xl border border-cream-200 bg-white"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-cream-200" />
                    <div className="space-y-3 p-5">
                      <div className="h-3 w-20 animate-pulse rounded bg-cream-200" />
                      <div className="h-5 w-2/3 animate-pulse rounded bg-cream-200" />
                      <div className="h-4 w-full animate-pulse rounded bg-cream-200" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-amber-200 bg-amber-50/70 px-6 py-14 text-center">
                <AlertTriangle className="h-10 w-10 text-amber-700" />
                <p className="mt-3 max-w-md text-sm font-medium text-amber-950">
                  {t.catalogue.loadError}
                </p>
                <p className="mt-1 text-xs text-amber-800/80">{error}</p>
                <button
                  type="button"
                  onClick={() => void loadData()}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>{t.catalogue.retry}</span>
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-leaf-300 bg-white px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-leaf-100 text-forest-800">
                  <Sprout className="h-7 w-7" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-forest-950">
                  {t.catalogue.emptyLiveTitle}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-bark-500">
                  {t.catalogue.emptyLiveDesc}
                </p>
                <button
                  type="button"
                  onClick={() => onEnquireProduct('')}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
                >
                  <MessageCircle className="h-4 w-4 text-leaf-300" />
                  <span>{t.catalogue.enquireNow}</span>
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-cream-200 bg-white px-6 py-14 text-center">
                <Search className="h-10 w-10 text-bark-500/70" />
                <h3 className="mt-4 text-lg font-bold text-forest-950">
                  {t.catalogue.noResultsTitle}
                </h3>
                <p className="mt-1 max-w-md text-sm text-bark-500">
                  {t.catalogue.noResultsDesc}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-full border border-forest-800 px-5 py-2 text-sm font-semibold text-forest-900 transition hover:bg-forest-900 hover:text-white"
                >
                  {t.catalogue.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onViewDetails={onSelectProduct}
                    onEnquire={(item) =>
                      onEnquireProduct(
                        language === 'mr' ? item.name_mr : item.name_en
                      )
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
