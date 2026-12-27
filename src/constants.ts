import type { ProductCategory, WhatsAppContact } from './types';

export const BUSINESS_NAME = {
  en: 'Twinkal Mini Nursery',
  mr: 'ट्विंकल मिनी नर्सरी',
} as const;

export const TAGLINES = {
  en: 'Bring Nature Closer to Your Home.',
  mr: 'निसर्गाचा सुंदर स्पर्श तुमच्या घरात!',
} as const;

/**
 * Fallback contacts used ONLY before Supabase (.env.local) is configured.
 * Once Supabase is connected, ALL public components load live contacts exclusively
 * from the `public.whatsapp_contacts` database table via ContactsContext.
 */
export const DEFAULT_WHATSAPP_CONTACTS: WhatsAppContact[] = [
  {
    id: 'fallback-twinkal',
    name_en: 'Twinkal Singare',
    name_mr: 'ट्विंकल शिंगारे',
    whatsapp_number: '919529445737',
    is_active: true,
    is_default: true,
    sort_order: 1,
  },
  {
    id: 'fallback-gayatri',
    name_en: 'Gayatri Metkar',
    name_mr: 'गायत्री मेटकर',
    whatsapp_number: '919356845417',
    is_active: true,
    is_default: false,
    sort_order: 2,
  },
];

export const DEFAULT_CATEGORIES: ProductCategory[] = [
  {
    id: 'default-flower-plants',
    slug: 'flower-plants',
    name_en: 'Flower Plants',
    name_mr: 'फुलांची रोपे',
    description_en:
      'Vibrant blooming flower plants to brighten balconies, gardens, and living spaces.',
    description_mr:
      'बाल्कनी, बाग आणि घराचा परिसर रंगीत व सुगंधी करणारी सुंदर फुलांची रोपे.',
    image_url: '/images/cat-flower-plants.jpg',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'default-indoor-plants',
    slug: 'indoor-plants',
    name_en: 'Indoor Plants',
    name_mr: 'घरातील रोपे',
    description_en:
      'Refreshing foliage and low-maintenance houseplants suited for calm interiors.',
    description_mr:
      'घरातील वातावरण ताजेतवाने आणि शांत ठेवणारी आकर्षक इनडोअर रोपे.',
    image_url: '/images/cat-indoor-plants.jpg',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'default-outdoor-plants',
    slug: 'outdoor-plants',
    name_en: 'Outdoor Plants',
    name_mr: 'बाहेरील रोपे',
    description_en:
      'Hardy ornamental plants, shrubs, and greenery for terraces, yards, and gardens.',
    description_mr:
      'गच्ची, अंगण आणि बागेसाठी टिकाऊ व हिरवीगार शोभेची बाहेरील रोपे.',
    image_url: '/images/cat-outdoor-plants.jpg',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'default-decorative-pots',
    slug: 'decorative-pots',
    name_en: 'Decorative Pots',
    name_mr: 'सजावटीच्या कुंड्या',
    description_en:
      'Elegant ceramic, terracotta, and designer planters crafted to elevate your greenery.',
    description_mr:
      'तुमच्या रोपांचे सौंदर्य वाढवणाऱ्या आकर्षक सिरॅमिक, मातीच्या व सजावटीच्या कुंड्या.',
    image_url: '/images/cat-decorative-pots.jpg',
    sort_order: 4,
    is_active: true,
  },
  {
    id: 'default-miniature-gardens',
    slug: 'miniature-gardens',
    name_en: 'Miniature Gardens',
    name_mr: 'मिनीएचर गार्डन्स',
    description_en:
      'Artfully arranged tabletop dish gardens and serene miniature landscapes.',
    description_mr:
      'टेबलटॉप आणि घरातील कोपऱ्यांसाठी कल्पकतेने तयार केलेली छोटी निसर्गसदृश गार्डन्स.',
    image_url: '/images/cat-miniature-gardens.jpg',
    sort_order: 5,
    is_active: true,
  },
  {
    id: 'default-gift-plants',
    slug: 'gift-plants',
    name_en: 'Gift Plants',
    name_mr: 'भेटवस्तू रोपे',
    description_en:
      'Thoughtful living green gifts for birthdays, celebrations, and special occasions.',
    description_mr:
      'वाढदिवस, सण आणि खास प्रसंगांसाठी सुंदर व कायमस्वरूपी हिरव्यागार भेटवस्तू.',
    image_url: '/images/cat-gift-plants.jpg',
    sort_order: 6,
    is_active: true,
  },
  {
    id: 'default-other-plants',
    slug: 'other-plants',
    name_en: 'Other Plants',
    name_mr: 'इतर रोपे',
    description_en:
      'Special varieties, herbs, saplings, and curated plant additions for every enthusiast.',
    description_mr:
      'विविध खास प्रकारची रोपे, औषधी वनस्पती आणि बागप्रेमींसाठी निवडक रोपे.',
    image_url: '/images/cat-other-plants.jpg',
    sort_order: 7,
    is_active: true,
  },
];

export const CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  'flower-plants': '/images/cat-flower-plants.jpg',
  'indoor-plants': '/images/cat-indoor-plants.jpg',
  'outdoor-plants': '/images/cat-outdoor-plants.jpg',
  'decorative-pots': '/images/cat-decorative-pots.jpg',
  'miniature-gardens': '/images/cat-miniature-gardens.jpg',
  'gift-plants': '/images/cat-gift-plants.jpg',
  'other-plants': '/images/cat-other-plants.jpg',
};

export const STORAGE_BUCKET = 'plant-images';
