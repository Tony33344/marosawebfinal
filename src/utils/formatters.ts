/**
 * Format a number as currency with the appropriate locale
 * @param amount The amount to format
 * @param locale The locale to use for formatting (defaults to 'sl-SI' for Slovenian)
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number, locale = 'sl-SI', currency = 'EUR'): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2
  }).format(amount);
};

/**
 * Format a date with the appropriate locale
 * @param date The date to format
 * @param locale The locale to use for formatting
 * @returns Formatted date string
 */
export const formatDate = (date: Date | string, locale = 'sl-SI'): string => {
  const dateObject = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(dateObject);
};

/**
 * Format a date and time with the appropriate locale
 * @param date The date to format
 * @param locale The locale to use for formatting
 * @returns Formatted date and time string
 */
export const formatDateTime = (date: Date | string, locale = 'sl-SI'): string => {
  const dateObject = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObject);
};

/**
 * Generate a UUID v4 string
 * @returns UUID v4 string
 */
export const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * Get phone number placeholder based on country
 * @param country The selected country
 * @returns Appropriate phone number placeholder
 */
export const getPhonePlaceholder = (country: string): string => {
  switch (country) {
    case 'Slovenija':
      return '041 222 333'; // Supports 040, 041, 051, 031, 070, etc.
    case 'Hrvaška':
      return '091 222 333';
    case 'Avstrija':
      return '+43 664 123 456';
    case 'Italija':
      return '+39 320 123 456';
    case 'Madžarska':
      return '+36 20 123 456';
    case 'Nemčija':
      return '+49 151 123 456';
    default:
      return '041 222 333';
  }
};

/**
 * Get country calling code
 * @param country The selected country
 * @returns Country calling code with +
 */
export const getCountryCode = (country: string): string => {
  switch (country) {
    case 'Slovenija':
      return '+386';
    case 'Hrvaška':
      return '+385';
    case 'Avstrija':
      return '+43';
    case 'Italija':
      return '+39';
    case 'Madžarska':
      return '+36';
    case 'Nemčija':
      return '+49';
    default:
      return '+386';
  }
};

/**
 * Format phone number based on country
 * @param phone The phone number to format
 * @param country The selected country
 * @returns Formatted phone number
 */
export const formatPhoneNumber = (phone: string, country: string): string => {
  if (!phone) return '';

  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '');

  // For Slovenia, if no country code is provided, format as local number
  if (country === 'Slovenija') {
    // Normalize international prefixes to local trunk-0 format
    let localDigits: string;
    if (cleaned.startsWith('+386')) {
      localDigits = '0' + cleaned.substring(4);
    } else if (cleaned.startsWith('00386')) {
      localDigits = '0' + cleaned.substring(5);
    } else if (cleaned.startsWith('386') && cleaned.length > 9) {
      localDigits = '0' + cleaned.substring(3);
    } else {
      localDigits = cleaned;
    }
    return formatSlovenianNumber(localDigits);
  }

  // For other countries, ensure it has the country code once enough
  // digits are entered — avoids the "+385" prefix appearing on first keypress
  const countryCode = getCountryCode(country);
  if (cleaned.startsWith('+')) {
    return cleaned.slice(0, 16);
  }
  if (cleaned.length >= 4) {
    return `${countryCode} ${cleaned.slice(0, 15)}`;
  }
  return cleaned;
};

/**
 * Format Slovenian phone number (local format without country code)
 * Supports all Slovenian carriers: 040, 041, 051, 031, 070, etc.
 * @param number The phone number digits
 * @returns Formatted Slovenian number
 */
const MOBILE_PREFIXES = ['030', '031', '040', '041', '051', '064', '065', '068', '069', '070', '071'];
const LANDLINE_PREFIXES = ['01', '02', '03', '04', '05', '07'];

const formatSlovenianNumber = (number: string): string => {
  if (!number) return '';

  // Only digits, preserve leading zeros, cap at 9 (longest valid local number)
  const cleaned = number.replace(/\D/g, '').slice(0, 9);

  // Group progressively while typing once the prefix is identifiable:
  // mobile 0XX XXX XXX (3-digit prefix), landline 0X XXX XXX (2-digit prefix)
  if (cleaned.length >= 3 && MOBILE_PREFIXES.includes(cleaned.substring(0, 3))) {
    return [cleaned.substring(0, 3), cleaned.substring(3, 6), cleaned.substring(6)]
      .filter(Boolean).join(' ');
  }
  if (cleaned.length >= 3 && LANDLINE_PREFIXES.includes(cleaned.substring(0, 2))) {
    return [cleaned.substring(0, 2), cleaned.substring(2, 5), cleaned.substring(5)]
      .filter(Boolean).join(' ');
  }

  // 8-digit mobile without leading 0 (41222333) — only when complete
  if (cleaned.length === 8 && !cleaned.startsWith('0')) {
    const firstTwo = cleaned.substring(0, 2);
    if (['40', '41', '51', '31', '70', '71', '30', '64', '68', '69'].includes(firstTwo)) {
      return `0${firstTwo} ${cleaned.substring(2, 5)} ${cleaned.substring(5)}`;
    }
  }
  // 7-digit landline without leading 0 (1222333 -> 01 222 333)
  if (cleaned.length === 7 && !cleaned.startsWith('0')) {
    return `0${cleaned.substring(0, 1)} ${cleaned.substring(1, 4)} ${cleaned.substring(4)}`;
  }

  return cleaned;
};
