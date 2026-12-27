import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Lock, Menu, MessageCircle, Sprout, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface NavbarProps {
  onOpenWhatsApp: (subject?: string) => void;
}

export function Navbar({ onOpenWhatsApp }: NavbarProps) {
  const { language, setLanguage, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { href: '#home', label: t.nav.home },
    { href: '#about', label: t.nav.about },
    { href: '#services', label: t.nav.services },
    { href: '#catalogue', label: t.nav.catalogue },
    { href: '#contact', label: t.nav.contact },
  ];

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-cream-300/80 bg-cream-50/95 shadow-sm backdrop-blur-md'
          : 'bg-forest-950/35 backdrop-blur-[2px]'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#home"
          className="flex shrink-0 items-center gap-2.5 group"
          onClick={handleNavClick}
        >
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
              scrolled || menuOpen
                ? 'bg-forest-900 text-leaf-200'
                : 'bg-white/15 text-leaf-200 ring-1 ring-white/25'
            }`}
          >
            <Sprout className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span
              className={`font-display text-lg font-bold tracking-tight sm:text-xl ${
                scrolled || menuOpen ? 'text-forest-900' : 'text-white'
              }`}
            >
              {t.brand}
            </span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
                scrolled
                  ? 'text-bark-700 hover:bg-leaf-100/70 hover:text-forest-900'
                  : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Language Switcher — always visible */}
          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className={`flex items-center rounded-full p-0.5 text-xs font-semibold transition ${
              scrolled || menuOpen
                ? 'border border-cream-300 bg-cream-200/80'
                : 'border border-white/25 bg-black/25 backdrop-blur-sm'
            }`}
          >
            <Globe
              className={`ml-2 mr-1 hidden h-3.5 w-3.5 sm:block ${
                scrolled || menuOpen ? 'text-forest-700' : 'text-leaf-200'
              }`}
            />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`rounded-full px-2.5 py-1.5 transition ${
                language === 'en'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : scrolled || menuOpen
                    ? 'text-bark-700 hover:text-forest-900'
                    : 'text-white/85 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('mr')}
              aria-pressed={language === 'mr'}
              className={`rounded-full px-2.5 py-1.5 transition ${
                language === 'mr'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : scrolled || menuOpen
                    ? 'text-bark-700 hover:text-forest-900'
                    : 'text-white/85 hover:text-white'
              }`}
            >
              मराठी
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenWhatsApp()}
            className="hidden items-center gap-1.5 rounded-full bg-leaf-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-700 sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.nav.enquire}</span>
          </button>

          <Link
            to="/admin/login"
            title={t.nav.admin}
            aria-label={t.nav.admin}
            className={`hidden h-9 w-9 items-center justify-center rounded-full border transition lg:inline-flex ${
              scrolled
                ? 'border-cream-300 text-bark-700 hover:border-forest-700 hover:bg-leaf-50 hover:text-forest-900'
                : 'border-white/25 text-white/85 hover:bg-white/15 hover:text-white'
            }`}
          >
            <Lock className="h-4 w-4" />
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition lg:hidden ${
              scrolled || menuOpen
                ? 'border-cream-300 text-forest-900 hover:bg-cream-200'
                : 'border-white/30 text-white hover:bg-white/15'
            }`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-cream-200 bg-cream-50 px-4 pb-6 pt-3 shadow-lg lg:hidden animate-fade-in">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="rounded-xl px-4 py-3 text-base font-medium text-bark-900 transition hover:bg-leaf-100/70 hover:text-forest-900"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-cream-200 pt-4">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenWhatsApp();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
            >
              <MessageCircle className="h-4 w-4 text-leaf-300" />
              <span>{t.hero.secondaryCta}</span>
            </button>

            <Link
              to="/admin/login"
              onClick={handleNavClick}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-medium text-bark-700 transition hover:bg-cream-100"
            >
              <Lock className="h-4 w-4" />
              <span>{t.footer.adminLink}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
