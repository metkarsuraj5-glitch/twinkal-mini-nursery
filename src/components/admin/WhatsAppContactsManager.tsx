import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Power,
  Star,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import {
  buildWhatsAppUrl,
  formatPhoneDisplay,
  validateWhatsAppNumber,
} from '../../lib/whatsapp';
import {
  deleteContactAdmin,
  saveContactAdmin,
  setDefaultContactAdmin,
  toggleContactActiveAdmin,
} from '../../services/contactsService';
import type { WhatsAppContact } from '../../types';

interface WhatsAppContactsManagerProps {
  contacts: WhatsAppContact[];
  onChanged: () => Promise<void>;
}

export function WhatsAppContactsManager({
  contacts,
  onChanged,
}: WhatsAppContactsManagerProps) {
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WhatsAppContact | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameMr, setNameMr] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const livePhoneCheck = useMemo(
    () =>
      phoneInput.trim().length > 0
        ? validateWhatsAppNumber(phoneInput)
        : null,
    [phoneInput]
  );

  const openAdd = () => {
    setEditing(null);
    setNameEn('');
    setNameMr('');
    setPhoneInput('+91 ');
    setSortOrder(String(contacts.length + 1));
    setIsActive(true);
    setIsDefault(contacts.length === 0);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (contact: WhatsAppContact) => {
    setEditing(contact);
    setNameEn(contact.name_en);
    setNameMr(contact.name_mr);
    setPhoneInput(formatPhoneDisplay(contact.whatsapp_number));
    setSortOrder(String(contact.sort_order));
    setIsActive(contact.is_active);
    setIsDefault(contact.is_default);
    setError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nameEn.trim()) {
      setError('Please enter the contact person name.');
      return;
    }

    const phoneCheck = validateWhatsAppNumber(phoneInput);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || 'Please enter a valid WhatsApp number.');
      return;
    }

    setSaving(true);
    try {
      await saveContactAdmin({
        id: editing?.id,
        name_en: nameEn,
        name_mr: nameMr,
        whatsapp_number: phoneCheck.normalized,
        is_active: isDefault ? true : isActive,
        is_default: isDefault,
        sort_order: Number(sortOrder) || 0,
      });
      await onChanged();
      setFormOpen(false);
      showToast(
        editing
          ? `Updated WhatsApp contact "${nameEn.trim()}". All website buttons now use this number.`
          : `Added WhatsApp contact "${nameEn.trim()}".`,
        'success'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save WhatsApp contact.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (contact: WhatsAppContact) => {
    if (contact.is_default) return;
    setBusyId(contact.id);
    try {
      await setDefaultContactAdmin(contact.id);
      await onChanged();
      showToast(
        `"${contact.name_en}" is now the default WhatsApp contact.`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not set default contact.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (contact: WhatsAppContact) => {
    const nextActive = !contact.is_active;
    setBusyId(contact.id);
    try {
      await toggleContactActiveAdmin(contact, contacts, nextActive);
      await onChanged();
      showToast(
        nextActive
          ? `"${contact.name_en}" is now active and visible on the website.`
          : `"${contact.name_en}" has been disabled and hidden from customers.`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update contact status.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (contact: WhatsAppContact) => {
    const confirmed = window.confirm(
      `Delete WhatsApp contact "${contact.name_en}" (${formatPhoneDisplay(
        contact.whatsapp_number
      )})?`
    );
    if (!confirmed) return;

    setBusyId(contact.id);
    try {
      await deleteContactAdmin(contact, contacts);
      await onChanged();
      showToast(`Deleted "${contact.name_en}".`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not delete contact.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = contacts.filter((c) => c.is_active).length;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-forest-950">
            Manage WhatsApp Contacts
          </h2>
          <p className="text-xs text-bark-500">
            Changes saved here automatically update the Contact Us section,
            product enquiry buttons, WhatsApp modals, and footer.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Contact</span>
        </button>
      </div>

      {/* Warning if no active contacts */}
      {activeCount === 0 && contacts.length > 0 && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-950">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            No WhatsApp contacts are currently active. Customers will not be
            able to send WhatsApp enquiries until you enable at least one
            contact.
          </span>
        </div>
      )}

      {/* Contacts List */}
      {contacts.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-leaf-300 bg-white px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-leaf-100 text-forest-800">
            <MessageCircle className="h-7 w-7" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-bold text-forest-950">
            No WhatsApp contacts yet
          </h3>
          <p className="mt-1 max-w-sm text-sm text-bark-500">
            Add your nursery contact persons so customers can enquire directly
            over WhatsApp.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-800"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Contact</span>
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {contacts.map((contact) => {
            const formatted = formatPhoneDisplay(contact.whatsapp_number);
            const testUrl = buildWhatsAppUrl(contact, 'en');
            const isBusy = busyId === contact.id;

            return (
              <div
                key={contact.id}
                className={`flex flex-col rounded-3xl border bg-white p-5 shadow-sm transition ${
                  contact.is_default
                    ? 'border-forest-700 ring-1 ring-forest-700/15'
                    : contact.is_active
                      ? 'border-cream-200'
                      : 'border-cream-300 bg-cream-50/70 opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        contact.is_active
                          ? 'bg-forest-900 text-leaf-200'
                          : 'bg-cream-200 text-bark-500'
                      }`}
                    >
                      <User className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-forest-950">
                        {contact.name_en}
                      </h3>
                      {contact.name_mr &&
                        contact.name_mr !== contact.name_en && (
                          <p className="text-xs font-medium text-forest-700">
                            {contact.name_mr}
                          </p>
                        )}
                      <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-bark-900">
                        <Phone className="h-3.5 w-3.5 text-forest-700" />
                        {formatted}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-semibold text-bark-500">
                    #{contact.sort_order}
                  </span>
                </div>

                {/* Badges */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      contact.is_active
                        ? 'border-leaf-300 bg-leaf-100 text-forest-900'
                        : 'border-cream-300 bg-cream-200 text-bark-700'
                    }`}
                  >
                    {contact.is_active ? 'Active' : 'Disabled'}
                  </span>

                  {contact.is_default && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-forest-900 px-2.5 py-0.5 text-[11px] font-semibold text-leaf-200">
                      <Star className="h-3 w-3 fill-current" />
                      Default Contact
                    </span>
                  )}

                  {testUrl && (
                    <a
                      href={testUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-forest-700 hover:text-forest-950 hover:underline"
                    >
                      <span>Test Link</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-auto flex flex-wrap gap-2 border-t border-cream-200 pt-4 mt-4">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(contact)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:bg-leaf-50 disabled:opacity-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  {!contact.is_default && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleSetDefault(contact)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-leaf-300 bg-leaf-50 px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:bg-forest-900 hover:text-white disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Star className="h-3.5 w-3.5" />
                      )}
                      <span>Set Default</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleActive(contact)}
                    className={`inline-flex items-center justify-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                      contact.is_active
                        ? 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
                        : 'border-leaf-300 bg-leaf-50 text-forest-900 hover:bg-leaf-100'
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>{contact.is_active ? 'Disable' : 'Enable'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(contact)}
                    aria-label={`Delete ${contact.name_en}`}
                    className="inline-flex items-center justify-center rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Contact Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-forest-950/65 p-4 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-contact-form-title"
          onClick={() => !saving && setFormOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-cream-200 bg-cream-50 p-6 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <h3
                id="wa-contact-form-title"
                className="font-display text-2xl font-bold text-forest-950"
              >
                {editing ? 'Edit WhatsApp Contact' : 'Add WhatsApp Contact'}
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
                className="rounded-full p-2 text-bark-500 hover:bg-cream-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="wc-name-en"
                  className="block text-sm font-semibold text-forest-950"
                >
                  Contact Name (English) *
                </label>
                <input
                  id="wc-name-en"
                  type="text"
                  required
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Twinkal Singare"
                  className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wc-name-mr"
                  className="block text-sm font-semibold text-forest-950"
                >
                  Contact Name (मराठी, optional)
                </label>
                <input
                  id="wc-name-mr"
                  type="text"
                  value={nameMr}
                  onChange={(e) => setNameMr(e.target.value)}
                  placeholder="उदा. ट्विंकल शिंगारे"
                  className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-bark-500">
                  If left blank, the English name will be shown in Marathi mode.
                </p>
              </div>

              <div>
                <label
                  htmlFor="wc-phone"
                  className="block text-sm font-semibold text-forest-950"
                >
                  WhatsApp Number *
                </label>
                <input
                  id="wc-phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+91 9529445737"
                  className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
                {livePhoneCheck && (
                  <p
                    className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-medium ${
                      livePhoneCheck.valid ? 'text-forest-700' : 'text-red-700'
                    }`}
                  >
                    {livePhoneCheck.valid ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Valid link: wa.me/{livePhoneCheck.normalized} (
                          {livePhoneCheck.display})
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{livePhoneCheck.error}</span>
                      </>
                    )}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="wc-order"
                  className="block text-sm font-semibold text-forest-950"
                >
                  Display Order
                </label>
                <input
                  id="wc-order"
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-cream-300 bg-white px-4 py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-forest-950">
                      Active Contact
                    </p>
                    <p className="text-[11px] text-bark-500">
                      Visible to customers on the website
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isDefault ? true : isActive}
                    disabled={isDefault}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-forest-800"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-cream-300 bg-white px-4 py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-forest-950">
                      Set as Default Contact
                    </p>
                    <p className="text-[11px] text-bark-500">
                      Pre-selected on enquiry modals and forms
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setIsDefault(next);
                      if (next) setIsActive(true);
                    }}
                    className="h-4 w-4 accent-forest-800"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-cream-200 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setFormOpen(false)}
                  className="rounded-full border border-cream-300 bg-white px-5 py-2 text-sm font-semibold text-bark-700 hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || Boolean(livePhoneCheck && !livePhoneCheck.valid)}
                  className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-2 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editing ? 'Save Changes' : 'Add Contact'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
