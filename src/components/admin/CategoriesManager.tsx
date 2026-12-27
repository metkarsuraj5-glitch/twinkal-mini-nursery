import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import {
  deleteCategoryAdmin,
  getCategoryImage,
  saveCategoryAdmin,
} from '../../services/catalogService';
import type { ProductCategory } from '../../types';

interface CategoriesManagerProps {
  categories: ProductCategory[];
  onChanged: () => Promise<void>;
}

export function CategoriesManager({
  categories,
  onChanged,
}: CategoriesManagerProps) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<ProductCategory | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [nameEn, setNameEn] = useState('');
  const [nameMr, setNameMr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descMr, setDescMr] = useState('');
  const [slug, setSlug] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setNameEn('');
    setNameMr('');
    setDescEn('');
    setDescMr('');
    setSlug('');
    setImageUrl('');
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (cat: ProductCategory) => {
    setEditing(cat);
    setNameEn(cat.name_en);
    setNameMr(cat.name_mr);
    setDescEn(cat.description_en);
    setDescMr(cat.description_mr);
    setSlug(cat.slug);
    setImageUrl(cat.image_url ?? '');
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
    setError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!nameEn.trim() || !nameMr.trim()) {
      setError('Both English and Marathi names are required.');
      return;
    }

    setSaving(true);
    try {
      await saveCategoryAdmin({
        id: editing?.id,
        slug,
        name_en: nameEn,
        name_mr: nameMr,
        description_en: descEn,
        description_mr: descMr,
        image_url: imageUrl || null,
        sort_order: Number(sortOrder) || 0,
        is_active: isActive,
      });
      await onChanged();
      setFormOpen(false);
      showToast(
        editing ? 'Category updated successfully.' : 'Category added.',
        'success'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save category.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: ProductCategory) => {
    const confirmed = window.confirm(
      `Delete category "${cat.name_en}"? Categories that still have products cannot be deleted.`
    );
    if (!confirmed) return;

    setDeletingId(cat.id);
    try {
      await deleteCategoryAdmin(cat.id);
      await onChanged();
      showToast('Category deleted.', 'success');
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Cannot delete category (remove its products first).',
        'error'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-forest-950">
            Product Categories
          </h2>
          <p className="text-xs text-bark-500">
            Organize your bilingual categories and control their visibility on
            the website.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm"
          >
            <div className="relative h-32 bg-cream-200">
              <img
                src={getCategoryImage(cat)}
                alt={cat.name_en}
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  cat.is_active
                    ? 'bg-leaf-100 text-forest-900'
                    : 'bg-bark-900/80 text-white'
                }`}
              >
                {cat.is_active ? 'Active' : 'Hidden'}
              </span>
              <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-forest-950">
                #{cat.sort_order}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <h3 className="text-base font-bold text-forest-950">
                {cat.name_en}
              </h3>
              <p className="text-sm font-medium text-forest-700">
                {cat.name_mr}
              </p>
              <p className="mt-2 line-clamp-2 text-xs text-bark-500">
                {cat.description_en}
              </p>
              <div className="mt-auto flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:bg-leaf-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={deletingId === cat.id}
                  onClick={() => void handleDelete(cat)}
                  className="inline-flex items-center justify-center rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  {deletingId === cat.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Category Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-forest-950/65 p-4 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => !saving && setFormOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-cream-200 bg-cream-50 p-6 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <h3 className="font-display text-2xl font-bold text-forest-950">
                {editing ? 'Edit Category' : 'Add Category'}
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={() => setFormOpen(false)}
                className="rounded-full p-2 text-bark-500 hover:bg-cream-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-forest-950">
                    Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest-950">
                    Name (मराठी) *
                  </label>
                  <input
                    type="text"
                    required
                    value={nameMr}
                    onChange={(e) => setNameMr(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-950">
                  Description (English)
                </label>
                <textarea
                  rows={2}
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-950">
                  Description (मराठी)
                </label>
                <textarea
                  rows={2}
                  value={descMr}
                  onChange={(e) => setDescMr(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-forest-950">
                    Slug (optional)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="auto-generated"
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest-950">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-950">
                  Cover Image Path / URL (optional)
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/cat-other-plants.jpg"
                  className="mt-1 w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-cream-300 bg-white px-4 py-2.5">
                <span className="text-sm font-semibold text-forest-950">
                  Visible on public website
                </span>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-forest-800"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-cream-200 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setFormOpen(false)}
                  className="rounded-full border border-cream-300 bg-white px-5 py-2 text-sm font-semibold text-bark-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-2 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
