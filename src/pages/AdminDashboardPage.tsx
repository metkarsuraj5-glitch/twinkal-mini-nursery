import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  FolderTree,
  Loader2,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Sprout,
  Trash2,
} from 'lucide-react';
import { CategoriesManager } from '../components/admin/CategoriesManager';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { WhatsAppContactsManager } from '../components/admin/WhatsAppContactsManager';
import { getAvailabilityStyle } from '../components/ProductCard';
import { useAuth } from '../contexts/AuthContext';
import { useContacts } from '../contexts/ContactsContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice } from '../lib/whatsapp';
import {
  deleteProductAdmin,
  fetchAllCategoriesAdmin,
  fetchAllProductsAdmin,
  getCategoryImage,
  saveProductAdmin,
} from '../services/catalogService';
import { fetchAllContactsAdmin } from '../services/contactsService';
import type { Product, ProductCategory, WhatsAppContact } from '../types';

type AdminTab = 'products' | 'categories' | 'contacts';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { refreshContacts } = useContacts();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prods, contactRows] = await Promise.all([
        fetchAllCategoriesAdmin(),
        fetchAllProductsAdmin(),
        fetchAllContactsAdmin(),
      ]);
      setCategories(cats);
      setProducts(prods);
      setContacts(contactRows);
      void refreshContacts();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard data from Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }, [refreshContacts]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category_id !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name_en.toLowerCase().includes(q) ||
        p.name_mr.toLowerCase().includes(q) ||
        p.description_en.toLowerCase().includes(q) ||
        p.description_mr.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter]);

  const stats = useMemo(
    () => ({
      total: products.length,
      published: products.filter((p) => p.is_published).length,
      drafts: products.filter((p) => !p.is_published).length,
      categories: categories.length,
      activeContacts: contacts.filter((c) => c.is_active).length,
    }),
    [products, categories, contacts]
  );

  const handleSignOut = async () => {
    await signOut();
    showToast('Signed out securely.', 'info');
    navigate('/admin/login', { replace: true });
  };

  const handleTogglePublished = async (product: Product) => {
    setBusyId(product.id);
    try {
      const updated = await saveProductAdmin({
        id: product.id,
        existingSlug: product.slug,
        category_id: product.category_id,
        name_en: product.name_en,
        name_mr: product.name_mr,
        description_en: product.description_en,
        description_mr: product.description_mr,
        price: product.price,
        availability: product.availability,
        images: product.images,
        is_published: !product.is_published,
      });
      setProducts((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast(
        updated.is_published
          ? `"${updated.name_en}" is now live on the website.`
          : `"${updated.name_en}" moved to draft.`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update status.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: Product) => {
    const ok = window.confirm(
      `Permanently delete "${product.name_en}" and all its uploaded photos?`
    );
    if (!ok) return;

    setBusyId(product.id);
    try {
      await deleteProductAdmin(product);
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      showToast(`Deleted "${product.name_en}".`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not delete product.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSaved = (saved: Product, isEdit: boolean) => {
    setFormOpen(false);
    setEditingProduct(null);
    if (isEdit) {
      setProducts((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
      showToast(`Updated "${saved.name_en}".`, 'success');
    } else {
      setProducts((prev) => [saved, ...prev]);
      showToast(`Added "${saved.name_en}".`, 'success');
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 text-bark-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-cream-200 bg-forest-950 text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-leaf-200">
              <Sprout className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-lg font-bold sm:text-xl">
                Twinkal Admin
              </p>
              <p className="hidden items-center gap-1 text-[11px] text-leaf-200 sm:flex">
                <ShieldCheck className="h-3 w-3" />
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-cream-100 transition hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Website</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-bark-500">
              Total Products
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-forest-950">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
              Published
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-forest-900">
              {stats.published}
            </p>
          </div>
          <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Hidden Drafts
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-amber-800">
              {stats.drafts}
            </p>
          </div>
          <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-bark-500">
              Active Contacts
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-forest-950">
              {stats.activeContacts}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-cream-300 pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                tab === 'products'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'border border-cream-300 bg-white text-bark-700 hover:bg-leaf-50'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Products</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('categories')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                tab === 'categories'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'border border-cream-300 bg-white text-bark-700 hover:bg-leaf-50'
              }`}
            >
              <FolderTree className="h-4 w-4" />
              <span>Categories</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('contacts')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                tab === 'contacts'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'border border-cream-300 bg-white text-bark-700 hover:bg-leaf-50'
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              <span>Manage WhatsApp Contacts</span>
            </button>
          </div>

          {tab === 'products' && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
          )}
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-forest-900">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-2 text-sm font-medium">Loading nursery data...</p>
          </div>
        ) : tab === 'categories' ? (
          <div className="mt-6">
            <CategoriesManager categories={categories} onChanged={loadAll} />
          </div>
        ) : tab === 'contacts' ? (
          <div className="mt-6">
            <WhatsAppContactsManager
              contacts={contacts}
              onChanged={loadAll}
            />
          </div>
        ) : (
          <div className="mt-6">
            {/* Search & Filter */}
            <div className="flex flex-col gap-3 rounded-2xl border border-cream-200 bg-white p-3.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bark-500" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search English or Marathi product names..."
                  className="w-full rounded-full border border-cream-300 bg-cream-50 py-2 pl-10 pr-4 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="rounded-full border border-cream-300 bg-cream-50 px-4 py-2 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_en}
                  </option>
                ))}
              </select>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-leaf-300 bg-white px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-leaf-100 text-forest-800">
                  <Sprout className="h-7 w-7" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-forest-950">
                  No products yet
                </h3>
                <p className="mt-1 max-w-sm text-sm text-bark-500">
                  Add your first plant, pot, or miniature garden to publish it
                  live on the Twinkal Mini Nursery website.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setFormOpen(true);
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-800"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add First Product</span>
                </button>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => {
                  const thumb =
                    product.images[0]?.url ||
                    (product.category ? getCategoryImage(product.category) : '');
                  const priceLabel = formatPrice(product.price);
                  const isBusy = busyId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm"
                    >
                      <div className="relative aspect-[4/3] bg-cream-200">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={product.name_en}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-forest-600">
                            <Sprout className="h-10 w-10" />
                          </div>
                        )}
                        <span
                          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            product.is_published
                              ? 'bg-forest-900 text-leaf-100'
                              : 'bg-amber-600 text-white'
                          }`}
                        >
                          {product.is_published ? 'Published' : 'Draft'}
                        </span>
                        <span
                          className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getAvailabilityStyle(
                            product.availability
                          )}`}
                        >
                          {product.availability.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-700">
                          {product.category?.name_en ?? 'Uncategorized'}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-forest-950">
                          {product.name_en}
                        </h3>
                        <p className="text-sm text-forest-700">
                          {product.name_mr}
                        </p>
                        <p className="mt-2 text-sm font-semibold text-bark-900">
                          {priceLabel || (
                            <span className="text-xs font-medium text-bark-500">
                              Price on enquiry
                            </span>
                          )}
                        </p>

                        <div className="mt-auto flex flex-wrap gap-2 pt-4">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingProduct(product);
                              setFormOpen(true);
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-forest-900 hover:bg-leaf-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleTogglePublished(product)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-bark-700 hover:bg-cream-100"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : product.is_published ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                            <span>{product.is_published ? 'Hide' : 'Publish'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(product)}
                            aria-label={`Delete ${product.name_en}`}
                            className="inline-flex items-center justify-center rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <ProductFormModal
        isOpen={formOpen}
        product={editingProduct}
        categories={categories}
        onClose={() => {
          setFormOpen(false);
          setEditingProduct(null);
        }}
        onSaved={handleSaved}
      />
    </div>
  );
}
