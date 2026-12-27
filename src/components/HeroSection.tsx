import { ArrowDown, ArrowRight, Globe, Leaf, MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HeroSectionProps {
  onOpenWhatsApp: (subject?: string) => void;
}

export function HeroSection({ onOpenWhatsApp }: HeroSectionProps) {
  const { t } = useLanguage();

  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] items-center overflow-hidden bg-forest-950 pt-20"
    >
      {/* Full-bleed nursery background */}
      <img
        src="/images/hero-nursery.jpg"
        alt={t.brand}
        className="absolute inset-0 h-full w-full object-cover object-center"
        fetchPriority="high"
      />

      {/* Rich botanical dark-to-transparent gradient overlay for readability */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/68 to-forest-950/35"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-forest-950/75 via-transparent to-forest-950/30"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-leaf-300/40 bg-forest-900/60 px-4 py-1.5 text-xs font-medium tracking-wide text-leaf-100 backdrop-blur-md sm:text-sm animate-fade-in-up">
            <Leaf className="h-3.5 w-3.5 text-leaf-300" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl animate-fade-in-up stagger-1">
            {t.hero.title}
          </h1>

          <p className="mt-4 font-display text-2xl font-medium italic text-leaf-200 sm:text-3xl animate-fade-in-up stagger-2">
            {t.hero.subtitle}
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-cream-100/90 sm:text-lg animate-fade-in-up stagger-2">
            {t.hero.description}
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center animate-fade-in-up stagger-3">
            <a
              href="#catalogue"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-forest-900 shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-leaf-100 sm:text-base"
            >
              <span>{t.hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => onOpenWhatsApp()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-leaf-300/60 bg-forest-900/70 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:border-leaf-200 hover:bg-forest-800 sm:text-base"
            >
              <MessageCircle className="h-4 w-4 text-leaf-300" />
              <span>{t.hero.secondaryCta}</span>
            </button>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-xs font-medium text-cream-100/85 sm:text-sm animate-fade-in-up stagger-4">
            <span className="inline-flex items-center gap-2">
              <Leaf className="h-4 w-4 text-leaf-300" />
              {t.hero.highlights.fresh}
            </span>
            <span className="inline-flex items-center gap-2">
              <Globe className="h-4 w-4 text-leaf-300" />
              {t.hero.highlights.bilingual}
            </span>
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-leaf-300" />
              {t.hero.highlights.whatsapp}
            </span>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#about"
        aria-label={t.hero.scrollDown}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-xs font-medium text-white/75 transition hover:text-white sm:flex"
      >
        <span>{t.hero.scrollDown}</span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
