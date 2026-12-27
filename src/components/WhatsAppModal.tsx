import { useEffect, useState } from 'react';
import { AlertCircle, MessageCircle, Phone, Sprout, Star, X } from 'lucide-react';
import { useContacts } from '../contexts/ContactsContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import {
  buildTelHref,
  buildWhatsAppMessage,
  formatPhoneDisplay,
  getContactDisplayName,
  openWhatsApp,
} from '../lib/whatsapp';
import type { WhatsAppContact } from '../types';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
}

export function WhatsAppModal({
  isOpen,
  onClose,
  productName,
}: WhatsAppModalProps) {
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const { contacts, defaultContact } = useContacts();
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );

  // Sync selection whenever contacts change or modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (
      !selectedContactId ||
      !contacts.some((c) => c.id === selectedContactId)
    ) {
      setSelectedContactId(defaultContact?.id ?? null);
    }
  }, [isOpen, contacts, defaultContact, selectedContactId]);

  if (!isOpen) return null;

  const selectedContact: WhatsAppContact | null =
    contacts.find((c) => c.id === selectedContactId) ?? defaultContact;

  const messagePreview = buildWhatsAppMessage(language, productName);
  const telHref = buildTelHref(selectedContact);

  const handleSend = () => {
    if (!selectedContact) {
      showToast(t.common.noActiveContacts, 'error');
      return;
    }
    const opened = openWhatsApp(selectedContact, language, productName);
    if (!opened) {
      showToast(t.common.invalidWhatsAppLink, 'error');
      return;
    }
    showToast(t.common.whatsappOpened, 'success');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-cream-200 bg-cream-50 p-6 shadow-2xl animate-scale-in sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.catalogue.closeModal}
          className="absolute right-4 top-4 rounded-full p-2 text-bark-500 transition hover:bg-cream-200 hover:text-forest-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-leaf-100 text-forest-800">
            <MessageCircle className="h-6 w-6" />
          </span>
          <div>
            <h3
              id="wa-modal-title"
              className="font-display text-2xl font-bold text-forest-950"
            >
              {t.catalogue.enquireNow}
            </h3>
            {productName && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-forest-700">
                <Sprout className="h-3.5 w-3.5" />
                {productName}
              </p>
            )}
          </div>
        </div>

        {contacts.length === 0 ? (
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <p>{t.common.noActiveContacts}</p>
          </div>
        ) : (
          <>
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-bark-500">
                {t.catalogue.selectContact}
              </p>
              <div className="mt-2.5 grid max-h-56 grid-cols-1 gap-2.5 overflow-y-auto pr-0.5">
                {contacts.map((person) => {
                  const active = selectedContact?.id === person.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => setSelectedContactId(person.id)}
                      className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? 'border-forest-700 bg-leaf-50 shadow-sm ring-1 ring-forest-700/20'
                          : 'border-cream-300 bg-white hover:border-leaf-400'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-forest-950">
                            {getContactDisplayName(person, language)}
                          </p>
                          {person.is_default && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-forest-900 px-2 py-0.5 text-[10px] font-semibold text-leaf-200">
                              <Star className="h-2.5 w-2.5 fill-current" />
                              {t.common.defaultBadge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-bark-500">
                          {formatPhoneDisplay(person.whatsapp_number)}
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          active
                            ? 'border-forest-700 bg-forest-700'
                            : 'border-cream-300'
                        }`}
                      >
                        {active && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-cream-200 bg-white p-3.5">
              <p className="text-xs leading-relaxed text-bark-700">
                {messagePreview}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleSend}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
              >
                <MessageCircle className="h-4 w-4 text-leaf-300" />
                <span>{t.catalogue.sendOnWhatsApp}</span>
              </button>
              {telHref && (
                <a
                  href={telHref}
                  className="flex items-center justify-center gap-2 rounded-full border border-cream-300 bg-white px-5 py-3 text-sm font-semibold text-forest-900 transition hover:bg-cream-200"
                >
                  <Phone className="h-4 w-4" />
                  <span>{t.catalogue.callNow}</span>
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
