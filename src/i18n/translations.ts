import type { AvailabilityStatus, Language } from '../types';

export interface Translations {
  brand: string;
  tagline: string;
  secondaryTagline: string;
  nav: {
    home: string;
    about: string;
    services: string;
    catalogue: string;
    contact: string;
    admin: string;
    enquire: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    highlights: {
      fresh: string;
      bilingual: string;
      whatsapp: string;
    };
    scrollDown: string;
  };
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    values: Array<{ title: string; desc: string }>;
    cta: string;
  };
  services: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Array<{ title: string; desc: string }>;
  };
  catalogue: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    clearSearch: string;
    allCategories: string;
    filterLabel: string;
    showingCount: (count: number) => string;
    priceOnEnquiry: string;
    viewDetails: string;
    enquireNow: string;
    enquireCategory: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    loading: string;
    loadError: string;
    retry: string;
    noResultsTitle: string;
    noResultsDesc: string;
    resetFilters: string;
    emptyLiveTitle: string;
    emptyLiveDesc: string;
    notConfiguredBannerTitle: string;
    notConfiguredBannerDesc: string;
    photosCount: (count: number) => string;
    browseCategory: string;
    closeModal: string;
    selectContact: string;
    sendOnWhatsApp: string;
    callNow: string;
    descriptionHeading: string;
    categoryHeading: string;
    availabilityHeading: string;
    priceHeading: string;
    prevPhoto: string;
    nextPhoto: string;
    productNotice: string;
    setupGuideLink: string;
  };
  availability: Record<AvailabilityStatus, string>;
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    choosePersonHint: string;
    whatsappBtn: string;
    callBtn: string;
    quickEnquiryTitle: string;
    quickEnquiryDesc: string;
    nameLabel: string;
    namePlaceholder: string;
    interestLabel: string;
    interestOptions: {
      general: string;
      flower: string;
      indoor: string;
      outdoor: string;
      pots: string;
      miniature: string;
      gift: string;
      other: string;
    };
    sendToLabel: string;
    sendMessageBtn: string;
    messageSentToast: string;
    noteNoInvented: string;
  };
  footer: {
    description: string;
    quickLinks: string;
    categoriesTitle: string;
    contactTitle: string;
    adminLink: string;
    rights: (year: number) => string;
    madeWith: string;
  };
  common: {
    whatsappOpened: string;
    loading: string;
    copied: string;
    backToHome: string;
    noActiveContacts: string;
    invalidWhatsAppLink: string;
    defaultBadge: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    brand: 'Twinkal Mini Nursery',
    tagline: 'Bring Nature Closer to Your Home.',
    secondaryTagline: 'Curated plants, flowers, pots, and miniature greenery.',
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Services',
      catalogue: 'Catalogue',
      contact: 'Contact',
      admin: 'Admin',
      enquire: 'WhatsApp',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      languageLabel: 'Select language',
    },
    hero: {
      badge: 'Lush Plants • Pots • Miniature Gardens',
      title: 'Twinkal Mini Nursery',
      subtitle: 'Bring Nature Closer to Your Home.',
      description:
        'Discover healthy flowering plants, refreshing indoor foliage, hardy outdoor greenery, decorative planters, handcrafted miniature gardens, and thoughtful living gifts.',
      primaryCta: 'Explore Catalogue',
      secondaryCta: 'Enquire on WhatsApp',
      highlights: {
        fresh: 'Healthy, curated plants',
        bilingual: 'English & मराठी support',
        whatsapp: 'Direct WhatsApp enquiry',
      },
      scrollDown: 'Scroll to explore',
    },
    about: {
      eyebrow: 'About Us',
      title: 'Thoughtful greenery nurtured for everyday homes',
      paragraphs: [
        'At Twinkal Mini Nursery, we believe every home, balcony, and workspace feels warmer, calmer, and more alive with the touch of nature.',
        'We focus on offering carefully selected flower plants, indoor and outdoor varieties, decorative pots, miniature gardens, and living gift plants so finding the right greenery feels simple and enjoyable.',
        'Prefer guidance before choosing? Reach out directly on WhatsApp and we will happily share availability, prices, and plant details in English or Marathi.',
      ],
      values: [
        {
          title: 'Healthy Selection',
          desc: 'Carefully picked plants suited for home corners, balconies, and open gardens.',
        },
        {
          title: 'Aesthetic Planters',
          desc: 'Decorative ceramic and earthen pots paired beautifully with greenery.',
        },
        {
          title: 'Personal Guidance',
          desc: 'Speak directly with our nursery team via WhatsApp.',
        },
        {
          title: 'Gifting & Miniatures',
          desc: 'Living gift plants and charming miniature gardens for special moments.',
        },
      ],
      cta: 'Chat with Us on WhatsApp',
    },
    services: {
      eyebrow: 'Our Services',
      title: 'Everything you need for a greener space',
      subtitle:
        'Explore our core nursery offerings. Reach out on WhatsApp for current availability and details.',
      items: [
        {
          title: 'Flower & Garden Plants',
          desc: 'Vibrant flowering plants and hardy outdoor greenery to brighten balconies, entrances, and home gardens.',
        },
        {
          title: 'Indoor Plant Selection',
          desc: 'Refreshing houseplants ideal for living rooms, study tables, bedrooms, and calm office corners.',
        },
        {
          title: 'Decorative Potting',
          desc: 'Thoughtful pairing of plants with decorative ceramic, terracotta, and minimalist planters.',
        },
        {
          title: 'Miniature Gardens',
          desc: 'Creative tabletop dish gardens and compact green landscapes crafted to add natural charm indoors.',
        },
        {
          title: 'Living Gift Plants',
          desc: 'Memorable, eco-friendly plant gifts for birthdays, housewarmings, festivals, and celebrations.',
        },
        {
          title: 'Direct WhatsApp Support',
          desc: 'Quick enquiry for plant details, pricing, and current stock directly from the nursery team.',
        },
      ],
    },
    catalogue: {
      eyebrow: 'Products Catalogue',
      title: 'Explore Our Green Collection',
      subtitle:
        'Search by plant name, filter by category, view full details, and send a direct WhatsApp enquiry in one tap.',
      searchPlaceholder: 'Search plants, flowers, pots, miniature gardens...',
      clearSearch: 'Clear search',
      allCategories: 'All',
      filterLabel: 'Filter by category',
      showingCount: (count) =>
        count === 1 ? 'Showing 1 product' : `Showing ${count} products`,
      priceOnEnquiry: 'Price on enquiry',
      viewDetails: 'View Details',
      enquireNow: 'WhatsApp Enquiry',
      enquireCategory: 'Enquire about this category',
      categoriesTitle: 'Browse by Category',
      categoriesSubtitle:
        'Select any category below to filter products or enquire directly on WhatsApp.',
      loading: 'Loading plants catalogue...',
      loadError:
        'Could not load live products right now. Please check your connection and try again.',
      retry: 'Try Again',
      noResultsTitle: 'No matching plants found',
      noResultsDesc:
        'Try another keyword or clear the category filter to view available items.',
      resetFilters: 'Reset Filters',
      emptyLiveTitle: 'Catalogue is being updated',
      emptyLiveDesc:
        'New plants and photographs will appear here as soon as they are published by our nursery team. Meanwhile, browse any category above or enquire directly on WhatsApp.',
      notConfiguredBannerTitle: 'Live product catalogue setup pending',
      notConfiguredBannerDesc:
        'The website is ready for live products. Once the Supabase Free Plan connection is configured and the admin publishes products, they will appear automatically below. You can still browse all 7 categories and send WhatsApp enquiries right now.',
      photosCount: (count) => (count === 1 ? '1 photo' : `${count} photos`),
      browseCategory: 'View Category',
      closeModal: 'Close details',
      selectContact: 'Choose contact person',
      sendOnWhatsApp: 'Send WhatsApp Enquiry',
      callNow: 'Call',
      descriptionHeading: 'Description',
      categoryHeading: 'Category',
      availabilityHeading: 'Availability',
      priceHeading: 'Price',
      prevPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
      productNotice:
        'Prices and live stock are confirmed directly over WhatsApp before finalizing.',
      setupGuideLink: 'Admin Panel',
    },
    availability: {
      in_stock: 'In Stock',
      limited: 'Limited Availability',
      out_of_stock: 'Currently Unavailable',
      on_order: 'Available on Order',
    },
    contact: {
      eyebrow: 'Contact Us',
      title: 'Ready to bring nature home?',
      subtitle:
        'Reach out directly to our nursery team via WhatsApp or phone for product details, pricing, and availability.',
      choosePersonHint: 'Select a contact person to message or call directly.',
      whatsappBtn: 'WhatsApp Now',
      callBtn: 'Call Now',
      quickEnquiryTitle: 'Quick WhatsApp Enquiry',
      quickEnquiryDesc:
        'Pick what you are looking for and open WhatsApp with your message ready to send.',
      nameLabel: 'Your Name (Optional)',
      namePlaceholder: 'Enter your name',
      interestLabel: 'What are you interested in?',
      interestOptions: {
        general: 'General Nursery Enquiry',
        flower: 'Flower Plants',
        indoor: 'Indoor Plants',
        outdoor: 'Outdoor Plants',
        pots: 'Decorative Pots',
        miniature: 'Miniature Gardens',
        gift: 'Gift Plants',
        other: 'Other Plants',
      },
      sendToLabel: 'Send enquiry to',
      sendMessageBtn: 'Open WhatsApp with Message',
      messageSentToast: 'Opening WhatsApp with your enquiry message...',
      noteNoInvented:
        'For nursery visit timings, current pricing, and stock availability, please message or call us directly.',
    },
    footer: {
      description:
        'Bring Nature Closer to Your Home. Discover plants, flowers, decorative pots, miniature gardens, and living gifts with easy WhatsApp enquiry.',
      quickLinks: 'Quick Links',
      categoriesTitle: 'Categories',
      contactTitle: 'Contact Persons',
      adminLink: 'Admin Login',
      rights: (year) => `© ${year} Twinkal Mini Nursery. All rights reserved.`,
      madeWith: 'Crafted with care for nature lovers.',
    },
    common: {
      whatsappOpened: 'Opening WhatsApp...',
      loading: 'Loading...',
      copied: 'Copied to clipboard',
      backToHome: 'Back to Website',
      noActiveContacts:
        'No active WhatsApp contact is currently available. Please check back shortly.',
      invalidWhatsAppLink:
        'Unable to open WhatsApp because the contact number is invalid.',
      defaultBadge: 'Default',
    },
  },
  mr: {
    brand: 'ट्विंकल मिनी नर्सरी',
    tagline: 'निसर्गाचा सुंदर स्पर्श तुमच्या घरात!',
    secondaryTagline: 'निवडक रोपे, फुले, सजावटीच्या कुंड्या आणि मिनीएचर गार्डन्स.',
    nav: {
      home: 'मुख्यपृष्ठ',
      about: 'आमच्याबद्दल',
      services: 'सेवा',
      catalogue: 'उत्पादने',
      contact: 'संपर्क',
      admin: 'अ‍ॅडमिन',
      enquire: 'व्हॉट्सअ‍ॅप',
      openMenu: 'मेनू उघडा',
      closeMenu: 'मेनू बंद करा',
      languageLabel: 'भाषा निवडा',
    },
    hero: {
      badge: 'हिरवीगार रोपे • कुंड्या • मिनीएचर गार्डन्स',
      title: 'ट्विंकल मिनी नर्सरी',
      subtitle: 'निसर्गाचा सुंदर स्पर्श तुमच्या घरात!',
      description:
        'सुंदर फुलांची रोपे, ताजेतवाने घरातील रोपे, टिकाऊ बाहेरील रोपे, सजावटीच्या कुंड्या, कलात्मक मिनीएचर गार्डन्स आणि खास भेटवस्तू रोपे येथे पाहा आणि सहज चौकशी करा.',
      primaryCta: 'उत्पादने पहा',
      secondaryCta: 'व्हॉट्सअ‍ॅपवर चौकशी करा',
      highlights: {
        fresh: 'निरोगी व निवडक रोपे',
        bilingual: 'मराठी आणि इंग्रजी सेवा',
        whatsapp: 'थेट व्हॉट्सअ‍ॅप संपर्क',
      },
      scrollDown: 'खाली पाहण्यासाठी स्क्रोल करा',
    },
    about: {
      eyebrow: 'आमच्याबद्दल',
      title: 'प्रत्येक घरासाठी प्रेमाने निवडलेली हिरवळ',
      paragraphs: [
        'ट्विंकल मिनी नर्सरीमध्ये आमचा विश्वास आहे की निसर्गाच्या सहवासाने प्रत्येक घर, बाल्कनी आणि कामाची जागा अधिक प्रसन्न, शांत आणि जिवंत होते.',
        'आम्ही तुमच्यासाठी निवडक फुलांची रोपे, घरातील व बाहेरील रोपे, आकर्षक सजावटीच्या कुंड्या, मिनीएचर गार्डन्स आणि भेटवस्तू रोपे उपलब्ध करून देण्याचा प्रयत्न करतो.',
        'कोणती रोपे निवडावीत याबद्दल माहिती हवी असल्यास, थेट व्हॉट्सअ‍ॅपवर संपर्क साधा. आम्ही तुम्हाला किंमत, उपलब्धता आणि रोपांची संपूर्ण माहिती आनंदाने देऊ.',
      ],
      values: [
        {
          title: 'निरोगी रोपांची निवड',
          desc: 'घर, बाल्कनी आणि बागेसाठी योग्य अशी ताजीतवानी व सुंदर रोपे.',
        },
        {
          title: 'आकर्षक कुंड्या',
          desc: 'रोपांचे सौंदर्य अधिक खुलवणाऱ्या सिरॅमिक आणि मातीच्या सजावटीच्या कुंड्या.',
        },
        {
          title: 'थेट मार्गदर्शन',
          desc: 'आमच्या नर्सरी टीमशी व्हॉट्सअ‍ॅपवर थेट बोला.',
        },
        {
          title: 'भेटवस्तू व मिनीएचर',
          desc: 'खास प्रसंगांसाठी भेटवस्तू रोपे आणि सुंदर मिनीएचर गार्डन्स.',
        },
      ],
      cta: 'व्हॉट्सअ‍ॅपवर संपर्क साधा',
    },
    services: {
      eyebrow: 'आमच्या सेवा',
      title: 'तुमच्या हिरव्यागार जागेसाठी आवश्यक सर्व काही',
      subtitle:
        'आमच्या नर्सरीतील विविध पर्याय पहा. सध्याची उपलब्धता आणि माहितीसाठी व्हॉट्सअ‍ॅपवर संपर्क साधा.',
      items: [
        {
          title: 'फुलांची आणि बागेची रोपे',
          desc: 'तुमची बाल्कनी, अंगण आणि बाग रंगीत व प्रसन्न करणारी सुंदर फुलांची व बाहेरील रोपे.',
        },
        {
          title: 'घरातील रोपांची निवड',
          desc: 'दिवाणखाना, अभ्यास टेबल, बेडरूम आणि ऑफिसच्या कोपऱ्यांसाठी योग्य इनडोअर रोपे.',
        },
        {
          title: 'सजावटीच्या कुंड्यांची जोडणी',
          desc: 'तुमच्या रोपांसाठी आकर्षक सिरॅमिक, मातीच्या आणि आधुनिक कुंड्यांचे सुंदर संयोजन.',
        },
        {
          title: 'मिनीएचर गार्डन्स',
          desc: 'टेबलटॉप आणि घरातील खास कोपऱ्यांसाठी कल्पकतेने तयार केलेली छोटी निसर्गसदृश गार्डन्स.',
        },
        {
          title: 'भेटवस्तू रोपे',
          desc: 'वाढदिवस, गृहप्रवेश, सण आणि इतर आनंदी प्रसंगांसाठी पर्यावरणपूरक हिरव्यागार भेटवस्तू.',
        },
        {
          title: 'थेट व्हॉट्सअ‍ॅप मदत',
          desc: 'रोपांची किंमत, उपलब्धता आणि अधिक माहितीसाठी थेट नर्सरी टीमशी झटपट संपर्क.',
        },
      ],
    },
    catalogue: {
      eyebrow: 'उत्पादन सूची',
      title: 'आमचा हिरवागार संग्रह पहा',
      subtitle:
        'रोपाच्या नावाने शोधा, प्रकारानुसार निवडा, संपूर्ण माहिती पहा आणि एका क्लिकवर व्हॉट्सअ‍ॅपवर चौकशी करा.',
      searchPlaceholder: 'रोपे, फुले, कुंड्या, मिनीएचर गार्डन्स शोधा...',
      clearSearch: 'शोध पुसा',
      allCategories: 'सर्व',
      filterLabel: 'प्रकारानुसार निवडा',
      showingCount: (count) =>
        count === 1 ? '१ उत्पादन दिसत आहे' : `एकूण ${count} उत्पादने दिसत आहेत`,
      priceOnEnquiry: 'किंमतीसाठी संपर्क साधा',
      viewDetails: 'अधिक माहिती',
      enquireNow: 'व्हॉट्सअ‍ॅप चौकशी',
      enquireCategory: 'या प्रकाराबद्दल चौकशी करा',
      categoriesTitle: 'प्रकारानुसार पहा',
      categoriesSubtitle:
        'खालील कोणताही प्रकार निवडा किंवा थेट व्हॉट्सअ‍ॅपवर माहिती विचारा.',
      loading: 'उत्पादनांची माहिती लोड होत आहे...',
      loadError:
        'सध्या उत्पादने लोड करता आली नाहीत. कृपया इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.',
      retry: 'पुन्हा प्रयत्न करा',
      noResultsTitle: 'जुळणारी रोपे आढळली नाहीत',
      noResultsDesc:
        'दुसरा शब्द वापरून शोधा किंवा सर्व उत्पादने पाहण्यासाठी फिल्टर काढून टाका.',
      resetFilters: 'फिल्टर काढून टाका',
      emptyLiveTitle: 'उत्पादन सूची अद्ययावत केली जात आहे',
      emptyLiveDesc:
        'नर्सरी टीमकडून नवीन रोपे आणि छायाचित्रे प्रसिद्ध होताच ती येथे दिसतील. तोपर्यंत तुम्ही वरील कोणताही प्रकार पाहू शकता किंवा थेट व्हॉट्सअ‍ॅपवर चौकशी करू शकता.',
      notConfiguredBannerTitle: 'लाईव्ह उत्पादन सूची सेटअप बाकी आहे',
      notConfiguredBannerDesc:
        'वेबसाईट लाईव्ह उत्पादनांसाठी तयार आहे. सुपाबेस (मोफत योजना) कनेक्शन पूर्ण करून अ‍ॅडमिनने उत्पादने जोडताच ती येथे आपोआप दिसतील. तोपर्यंत तुम्ही सर्व ७ प्रकार पाहू शकता आणि व्हॉट्सअ‍ॅपवर चौकशी करू शकता.',
      photosCount: (count) => (count === 1 ? '१ फोटो' : `${count} फोटो`),
      browseCategory: 'प्रकार पहा',
      closeModal: 'माहिती बंद करा',
      selectContact: 'संपर्क व्यक्ती निवडा',
      sendOnWhatsApp: 'व्हॉट्सअ‍ॅपवर संदेश पाठवा',
      callNow: 'कॉल करा',
      descriptionHeading: 'वर्णन',
      categoryHeading: 'प्रकार',
      availabilityHeading: 'उपलब्धता',
      priceHeading: 'किंमत',
      prevPhoto: 'मागील फोटो',
      nextPhoto: 'पुढील फोटो',
      productNotice:
        'किंमत आणि सध्याची उपलब्धता व्हॉट्सअ‍ॅपवर थेट निश्चित केली जाते.',
      setupGuideLink: 'अ‍ॅडमिन पॅनेल',
    },
    availability: {
      in_stock: 'उपलब्ध',
      limited: 'मर्यादित उपलब्धता',
      out_of_stock: 'सध्या उपलब्ध नाही',
      on_order: 'ऑर्डरनुसार उपलब्ध',
    },
    contact: {
      eyebrow: 'संपर्क साधा',
      title: 'तुमच्या घरात निसर्ग आणायला तयार आहात का?',
      subtitle:
        'रोपांची माहिती, किंमत आणि उपलब्धता जाणून घेण्यासाठी आमच्या नर्सरी टीमशी थेट व्हॉट्सअ‍ॅप किंवा कॉलवर संपर्क साधा.',
      choosePersonHint: 'थेट संदेश किंवा कॉल करण्यासाठी संपर्क व्यक्ती निवडा.',
      whatsappBtn: 'व्हॉट्सअ‍ॅप करा',
      callBtn: 'कॉल करा',
      quickEnquiryTitle: 'झटपट व्हॉट्सअ‍ॅप चौकशी',
      quickEnquiryDesc:
        'तुम्हाला कशाबद्दल माहिती हवी आहे ते निवडा आणि तयार संदेशासह व्हॉट्सअ‍ॅप उघडा.',
      nameLabel: 'तुमचे नाव (ऐच्छिक)',
      namePlaceholder: 'तुमचे नाव लिहा',
      interestLabel: 'तुम्हाला कशामध्ये रस आहे?',
      interestOptions: {
        general: 'नर्सरीबद्दल सामान्य चौकशी',
        flower: 'फुलांची रोपे',
        indoor: 'घरातील रोपे',
        outdoor: 'बाहेरील रोपे',
        pots: 'सजावटीच्या कुंड्या',
        miniature: 'मिनीएचर गार्डन्स',
        gift: 'भेटवस्तू रोपे',
        other: 'इतर रोपे',
      },
      sendToLabel: 'कोणाकडे चौकशी पाठवायची?',
      sendMessageBtn: 'संदेशासह व्हॉट्सअ‍ॅप उघडा',
      messageSentToast: 'तुमच्या संदेशासह व्हॉट्सअ‍ॅप उघडत आहे...',
      noteNoInvented:
        'भेट देण्याची वेळ, सध्याची किंमत आणि उपलब्धतेसाठी कृपया थेट संदेश किंवा कॉल करा.',
    },
    footer: {
      description:
        'निसर्गाचा सुंदर स्पर्श तुमच्या घरात! रोपे, फुले, सजावटीच्या कुंड्या, मिनीएचर गार्डन्स आणि भेटवस्तू रोपे पहा आणि व्हॉट्सअ‍ॅपवर सहज चौकशी करा.',
      quickLinks: 'महत्त्वाच्या लिंक्स',
      categoriesTitle: 'उत्पादन प्रकार',
      contactTitle: 'संपर्क व्यक्ती',
      adminLink: 'अ‍ॅडमिन लॉगिन',
      rights: (year) => `© ${year} ट्विंकल मिनी नर्सरी. सर्व हक्क राखीव.`,
      madeWith: 'निसर्गप्रेमींसाठी प्रेमाने साकारलेली.',
    },
    common: {
      whatsappOpened: 'व्हॉट्सअ‍ॅप उघडत आहे...',
      loading: 'लोड होत आहे...',
      copied: 'कॉपी केले',
      backToHome: 'मुख्य वेबसाइटवर जा',
      noActiveContacts:
        'सध्या कोणताही सक्रिय व्हॉट्सअ‍ॅप संपर्क उपलब्ध नाही. कृपया थोड्या वेळाने पुन्हा पहा.',
      invalidWhatsAppLink:
        'संपर्क क्रमांक अवैध असल्यामुळे व्हॉट्सअ‍ॅप उघडता आले नाही.',
      defaultBadge: 'मुख्य',
    },
  },
};
