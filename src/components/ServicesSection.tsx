import {
  Flower2,
  Gift,
  Home,
  MessageCircle,
  Palette,
  Trees,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const SERVICE_ICONS = [Flower2, Home, Palette, Trees, Gift, MessageCircle];

export function ServicesSection() {
  const { t } = useLanguage();

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-cream-100 py-20 botanical-pattern sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700 sm:text-sm">
            {t.services.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl lg:text-5xl">
            {t.services.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-bark-700">
            {t.services.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {t.services.items.map((service, idx) => {
            const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
            return (
              <div
                key={service.title}
                className="group relative flex flex-col rounded-3xl border border-cream-200 bg-white/90 p-7 shadow-sm backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-leaf-300 hover:shadow-xl hover:shadow-forest-950/8"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900 text-leaf-200 transition duration-300 group-hover:bg-forest-700">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-forest-950">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-bark-500">
                  {service.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
