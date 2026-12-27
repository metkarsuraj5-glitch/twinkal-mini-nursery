import { Link } from 'react-router-dom';
import { Lock, MessageCircle, Phone, Sprout } from 'lucide-react';
import { DEFAULT_CATEGORIES } from '../constants';
import { useContacts } from '../contexts/ContactsContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  buildTelHref,
  formatPhoneDisplay,
  getContactDisplayName,
  openWhatsApp,
} from '../lib/whatsapp';

interface FooterProps {
  onSelectCategorySlug: (slug: string) => void;
}

export function Footer({ onSelectCategorySlug }: FooterProps) {
  const { language, t } = useLanguage();
  const { contacts } = useContacts();
  const year = new Date().getFullYear();

  const handleCategoryClick = (slug: string) => {
    onSelectCategorySlug(slug);
    const el = document.getElementById('catalogue');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-forest-950 text-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <a href="#home" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-leaf-300 ring-1 ring-white/15">
                <Sprout className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-bold text-white">
                {t.brand}
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-200/80">
              {t.footer.description}
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-leaf-300">
              {t.footer.quickLinks}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/85">
              <li>
                <a href="#home" className="transition hover:text-white">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-white">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="#services" className="transition hover:text-white">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="#catalogue" className="transition hover:text-white">
                  {t.nav.catalogue}
                </a>
              </li>
              <li>
                <a href="#contact" className="transition hover:text-white">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-leaf-300">
              {t.footer.categoriesTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/85">
              {DEFAULT_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="transition hover:text-white"
                  >
                    {language === 'mr' ? cat.name_mr : cat.name_en}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Active WhatsApp Contacts */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-leaf-300">
              {t.footer.contactTitle}
            </h3>
            {contacts.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-cream-200/70">
                {t.common.noActiveContacts}
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {contacts.map((person) => {
                  const telHref = buildTelHref(person);
                  return (
                    <li
                      key={person.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-3.5"
                    >
                      <p className="text-sm font-semibold text-white">
                        {getContactDisplayName(person, language)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-cream-200/85">
                        {telHref && (
                          <a
                            href={telHref}
                            className="inline-flex items-center gap-1 transition hover:text-leaf-200"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            {formatPhoneDisplay(person.whatsapp_number)}
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openWhatsApp(person, language)}
                          className="inline-flex items-center gap-1 font-semibold text-leaf-300 transition hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {t.nav.enquire}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-cream-200/70 sm:flex-row">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <p>{t.footer.rights(year)}</p>
            <p>{t.footer.madeWith}</p>
          </div>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-cream-200/85 transition hover:border-leaf-300 hover:bg-white/10 hover:text-white"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{t.footer.adminLink}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
