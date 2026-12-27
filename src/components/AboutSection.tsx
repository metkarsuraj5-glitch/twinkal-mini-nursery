import { Gift, HeartHandshake, Leaf, MessageCircle, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface AboutSectionProps {
  onOpenWhatsApp: (subject?: string) => void;
}

const VALUE_ICONS = [Leaf, Sparkles, HeartHandshake, Gift];

export function AboutSection({ onOpenWhatsApp }: AboutSectionProps) {
  const { t } = useLanguage();

  return (
    <section id="about" className="relative bg-cream-50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Photo */}
          <div className="lg:col-span-5">
            <div className="relative">
              <div
                className="absolute -bottom-4 -right-4 h-full w-full rounded-[2rem] border border-leaf-300/60 bg-leaf-100/60"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[2rem] shadow-xl shadow-forest-950/10">
                <img
                  src="/images/about-nursery.jpg"
                  alt={t.brand}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-[1.03]"
                />
              </div>
              <div className="absolute -top-4 left-4 rounded-2xl border border-cream-200 bg-white/95 px-4 py-2.5 shadow-md backdrop-blur-sm">
                <p className="font-display text-sm font-bold text-forest-900">
                  {t.brand}
                </p>
                <p className="text-xs text-forest-700">{t.tagline}</p>
              </div>
            </div>
          </div>

          {/* Copy + Values */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700 sm:text-sm">
              {t.about.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-forest-950 sm:text-4xl lg:text-5xl">
              {t.about.title}
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-bark-700">
              {t.about.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {t.about.values.map((item, idx) => {
                const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-cream-200 bg-white p-5 transition duration-300 hover:border-leaf-300 hover:shadow-md hover:shadow-forest-950/5"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-leaf-100 text-forest-800">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3.5 text-base font-semibold text-forest-950">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-bark-500">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onOpenWhatsApp()}
                className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-forest-800"
              >
                <MessageCircle className="h-4 w-4 text-leaf-300" />
                <span>{t.about.cta}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
