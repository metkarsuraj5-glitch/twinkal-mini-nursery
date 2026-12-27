import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, MessageCircle, Phone, Send, Star, User } from 'lucide-react';
import { useContacts } from '../contexts/ContactsContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import {
  buildTelHref,
  formatPhoneDisplay,
  getContactDisplayName,
  openWhatsApp,
} from '../lib/whatsapp';
import type { WhatsAppContact } from '../types';

export function ContactSection() {
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const { contacts, defaultContact } = useContacts();
  const [name, setName] = useState('');
  const [interestKey, setInterestKey] =
    useState<keyof typeof t.contact.interestOptions>('general');
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (
      !selectedContactId ||
      !contacts.some((c) => c.id === selectedContactId)
    ) {
      setSelectedContactId(defaultContact?.id ?? null);
    }
  }, [contacts, defaultContact, selectedContactId]);

  const selectedContact: WhatsAppContact | null =
    contacts.find((c) => c.id === selectedContactId) ?? defaultContact;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedContact) {
      showToast(t.common.noActiveContacts, 'error');
      return;
    }

    const interestLabel = t.contact.interestOptions[interestKey];
    const subject = interestKey !== 'general' ? interestLabel : undefined;

    let customMessage: string | undefined;
    if (name.trim().length > 0 && subject) {
      customMessage =
        language === 'mr'
          ? `नमस्कार ट्विंकल मिनी नर्सरी, मी ${name.trim()} बोलत आहे. मला ${subject} मध्ये रस आहे. कृपया किंमत आणि अधिक माहिती सांगा.`
          : `Hello Twinkal Mini Nursery, my name is ${name.trim()}. I am interested in ${subject}. Please share the price and details.`;
    } else if (name.trim().length > 0) {
      customMessage =
        language === 'mr'
          ? `नमस्कार ट्विंकल मिनी नर्सरी, मी ${name.trim()} बोलत आहे. मला तुमच्याकडील रोपे आणि कुंड्यांबद्दल अधिक माहिती हवी आहे.`
          : `Hello Twinkal Mini Nursery, my name is ${name.trim()}. I would like to know more about your plants and planters.`;
    }

    const opened = openWhatsApp(selectedContact, language, subject, customMessage);
    if (!opened) {
      showToast(t.common.invalidWhatsAppLink, 'error');
      return;
    }

    showToast(t.contact.messageSentToast, 'success');
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-cream-50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700 sm:text-sm">
            {t.contact.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl lg:text-5xl">
            {t.contact.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-bark-700">
            {t.contact.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Active Contact Persons from Supabase */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {contacts.length === 0 ? (
              <div className="flex items-start gap-3 rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <p>{t.common.noActiveContacts}</p>
              </div>
            ) : (
              contacts.map((person) => {
                const telHref = buildTelHref(person);
                return (
                  <div
                    key={person.id}
                    className={`rounded-3xl border bg-white p-6 shadow-sm transition duration-300 hover:border-leaf-300 hover:shadow-lg hover:shadow-forest-950/5 ${
                      person.is_default ? 'border-forest-700/40' : 'border-cream-200'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-forest-900 text-leaf-200">
                        <User className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-2xl font-bold text-forest-950">
                            {getContactDisplayName(person, language)}
                          </h3>
                          {person.is_default && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-leaf-100 px-2 py-0.5 text-[10px] font-semibold text-forest-900">
                              <Star className="h-2.5 w-2.5 fill-current" />
                              {t.common.defaultBadge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-forest-700">
                          {formatPhoneDisplay(person.whatsapp_number)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const ok = openWhatsApp(person, language);
                          showToast(
                            ok
                              ? t.common.whatsappOpened
                              : t.common.invalidWhatsAppLink,
                            ok ? 'success' : 'error'
                          );
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800"
                      >
                        <MessageCircle className="h-4 w-4 text-leaf-300" />
                        <span>{t.contact.whatsappBtn}</span>
                      </button>
                      {telHref && (
                        <a
                          href={telHref}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:border-forest-700 hover:bg-leaf-50"
                        >
                          <Phone className="h-4 w-4" />
                          <span>{t.contact.callBtn}</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            <div className="rounded-2xl border border-leaf-200 bg-leaf-50/70 p-4 text-sm leading-relaxed text-forest-900">
              {t.contact.noteNoInvented}
            </div>
          </div>

          {/* Quick WhatsApp Enquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h3 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                {t.contact.quickEnquiryTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-bark-500">
                {t.contact.quickEnquiryDesc}
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-forest-950"
                  >
                    {t.contact.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="mt-2 w-full rounded-2xl border border-cream-300 bg-cream-50 px-4 py-3 text-sm text-bark-900 placeholder:text-bark-500 transition focus:border-forest-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-interest"
                    className="block text-sm font-semibold text-forest-950"
                  >
                    {t.contact.interestLabel}
                  </label>
                  <select
                    id="contact-interest"
                    value={interestKey}
                    onChange={(e) =>
                      setInterestKey(
                        e.target.value as keyof typeof t.contact.interestOptions
                      )
                    }
                    className="mt-2 w-full rounded-2xl border border-cream-300 bg-cream-50 px-4 py-3 text-sm text-bark-900 transition focus:border-forest-700 focus:bg-white focus:outline-none"
                  >
                    {(
                      Object.keys(t.contact.interestOptions) as Array<
                        keyof typeof t.contact.interestOptions
                      >
                    ).map((key) => (
                      <option key={key} value={key}>
                        {t.contact.interestOptions[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-sm font-semibold text-forest-950">
                    {t.contact.sendToLabel}
                  </p>
                  {contacts.length === 0 ? (
                    <p className="mt-2 text-xs text-amber-800">
                      {t.common.noActiveContacts}
                    </p>
                  ) : (
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      {contacts.map((person) => {
                        const active = selectedContact?.id === person.id;
                        return (
                          <button
                            key={person.id}
                            type="button"
                            onClick={() => setSelectedContactId(person.id)}
                            className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                              active
                                ? 'border-forest-700 bg-leaf-50 ring-1 ring-forest-700/20'
                                : 'border-cream-300 bg-cream-50 hover:border-leaf-400'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <p className="truncate text-sm font-semibold text-forest-950">
                                {getContactDisplayName(person, language)}
                              </p>
                              <p className="text-xs text-bark-500">
                                {formatPhoneDisplay(person.whatsapp_number)}
                              </p>
                            </div>
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                                active
                                  ? 'border-forest-700 bg-forest-700'
                                  : 'border-cream-300'
                              }`}
                            >
                              {active && (
                                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!selectedContact}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                >
                  <Send className="h-4 w-4 text-leaf-300" />
                  <span>{t.contact.sendMessageBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
