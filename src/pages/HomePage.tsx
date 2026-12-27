import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { AboutSection } from '../components/AboutSection';
import { CatalogueSection } from '../components/CatalogueSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ServicesSection } from '../components/ServicesSection';
import { WhatsAppModal } from '../components/WhatsAppModal';
import { useLanguage } from '../contexts/LanguageContext';
import type { Product } from '../types';

export function HomePage() {
  const { t } = useLanguage();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [whatsAppSubject, setWhatsAppSubject] = useState<string | undefined>(
    undefined
  );
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [footerCategorySlug, setFooterCategorySlug] = useState<string | null>(
    null
  );

  const openWhatsAppModal = (subject?: string) => {
    setWhatsAppSubject(subject && subject.trim().length > 0 ? subject : undefined);
    setWhatsAppOpen(true);
  };

  return (
    <div className="min-h-screen bg-cream-100 text-bark-900">
      <Navbar onOpenWhatsApp={openWhatsAppModal} />

      <main>
        <HeroSection onOpenWhatsApp={openWhatsAppModal} />
        <AboutSection onOpenWhatsApp={openWhatsAppModal} />
        <ServicesSection />
        <CatalogueSection
          onSelectProduct={setSelectedProduct}
          onEnquireProduct={openWhatsAppModal}
          externalCategorySlug={footerCategorySlug}
          onClearExternalCategory={() => setFooterCategorySlug(null)}
        />
        <ContactSection />
      </main>

      <Footer onSelectCategorySlug={setFooterCategorySlug} />

      {/* Floating WhatsApp Quick Button (Mobile & Desktop) */}
      <button
        type="button"
        onClick={() => openWhatsAppModal()}
        aria-label={t.catalogue.enquireNow}
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-forest-900 text-leaf-200 shadow-xl shadow-forest-950/30 ring-2 ring-white transition hover:scale-105 hover:bg-forest-800 sm:bottom-6 sm:right-6"
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* WhatsApp Contact Selector Modal */}
      <WhatsAppModal
        isOpen={whatsAppOpen}
        onClose={() => setWhatsAppOpen(false)}
        productName={whatsAppSubject}
      />
    </div>
  );
}
