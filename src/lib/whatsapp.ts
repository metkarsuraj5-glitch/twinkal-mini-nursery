import type { Language, WhatsAppContact } from '../types';

export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  display: string;
  error: string | null;
}

/**
 * Strips spaces, dashes, brackets, leading '+' or '00', returning raw digits.
 * If exactly 10 digits starting with 6-9 are provided, assumes Indian (+91) mobile number.
 */
export function normalizeWhatsAppNumber(input: string): string {
  const cleaned = input.trim().replace(/[^\d+]/g, '');
  let digits = cleaned.replace(/^\+/, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  digits = digits.replace(/\D/g, '');

  // Friendly handling for 10-digit Indian mobile numbers (e.g. 9529445737 -> 919529445737)
  if (/^[6-9]\d{9}$/.test(digits)) {
    digits = `91${digits}`;
  }
  return digits;
}

export function formatPhoneDisplay(numberOrDigits: string): string {
  const digits = normalizeWhatsAppNumber(numberOrDigits);
  if (!digits) return '';
  // India format: +91 9529445737
  if (digits.startsWith('91') && digits.length === 12) {
    return `+91 ${digits.slice(2)}`;
  }
  return `+${digits}`;
}

export function validateWhatsAppNumber(input: string): PhoneValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      display: '',
      error: 'Please enter a WhatsApp phone number.',
    };
  }

  // Reject alphabetic characters explicitly
  if (/[a-zA-Z]/.test(trimmed)) {
    return {
      valid: false,
      normalized: '',
      display: '',
      error: 'Phone number cannot contain letters.',
    };
  }

  const normalized = normalizeWhatsAppNumber(trimmed);

  // Strict E.164 digits validation (8 to 15 digits, cannot start with 0)
  if (!/^[1-9]\d{7,14}$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      display: '',
      error:
        'Enter a valid WhatsApp number with country code (e.g. +91 9529445737).',
    };
  }

  // Extra validation specifically for Indian (+91) mobile numbers
  if (normalized.startsWith('91')) {
    if (normalized.length !== 12 || !/^91[6-9]\d{9}$/.test(normalized)) {
      return {
        valid: false,
        normalized,
        display: '',
        error:
          'Indian WhatsApp numbers must be +91 followed by a valid 10-digit mobile number (e.g. +91 9529445737).',
      };
    }
  }

  return {
    valid: true,
    normalized,
    display: formatPhoneDisplay(normalized),
    error: null,
  };
}

export function isValidWhatsAppContact(
  contact:
    | Pick<WhatsAppContact, 'whatsapp_number' | 'is_active'>
    | null
    | undefined
): boolean {
  if (!contact || !contact.is_active) return false;
  return validateWhatsAppNumber(contact.whatsapp_number).valid;
}

export function getContactDisplayName(
  contact: Pick<WhatsAppContact, 'name_en' | 'name_mr'>,
  language: Language
): string {
  if (language === 'mr') {
    return contact.name_mr.trim() || contact.name_en.trim();
  }
  return contact.name_en.trim() || contact.name_mr.trim();
}

export function buildWhatsAppMessage(
  language: Language,
  productName?: string
): string {
  if (productName && productName.trim().length > 0) {
    if (language === 'mr') {
      return `नमस्कार ट्विंकल मिनी नर्सरी, मला ${productName.trim()} मध्ये रस आहे. कृपया किंमत आणि अधिक माहिती सांगा.`;
    }
    return `Hello Twinkal Mini Nursery, I am interested in ${productName.trim()}. Please share the price and details.`;
  }

  if (language === 'mr') {
    return 'नमस्कार ट्विंकल मिनी नर्सरी, मला तुमच्याकडील रोपे आणि कुंड्यांबद्दल अधिक माहिती हवी आहे. कृपया मदत करा.';
  }
  return 'Hello Twinkal Mini Nursery, I would like to know more about your plants and planters. Please share the details.';
}

export function buildWhatsAppUrl(
  contact: Pick<WhatsAppContact, 'whatsapp_number'> | null | undefined,
  language: Language,
  productName?: string,
  customMessage?: string
): string {
  if (!contact) return '';
  const check = validateWhatsAppNumber(contact.whatsapp_number);
  if (!check.valid) return '';

  const message =
    customMessage && customMessage.trim().length > 0
      ? customMessage.trim()
      : buildWhatsAppMessage(language, productName);

  return `https://wa.me/${check.normalized}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(
  contact: Pick<WhatsAppContact, 'whatsapp_number'> | null | undefined,
  language: Language,
  productName?: string,
  customMessage?: string
): boolean {
  const url = buildWhatsAppUrl(contact, language, productName, customMessage);
  if (!url) return false;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}

export function buildTelHref(
  contact: Pick<WhatsAppContact, 'whatsapp_number'> | null | undefined
): string {
  if (!contact) return '';
  const check = validateWhatsAppNumber(contact.whatsapp_number);
  if (!check.valid) return '';
  return `tel:+${check.normalized}`;
}

export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined || Number.isNaN(Number(price))) {
    return '';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(Number(price));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
