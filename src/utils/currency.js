/**
 * Currency configuration dictionary containing symbols, labels, locales,
 * and realistic exchange rates (relative to base USD = 1.0) for live conversion.
 */
export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US', rate: 1.0 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'de-DE', rate: 0.92 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', locale: 'en-GB', rate: 0.78 },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', locale: 'en-IN', rate: 83.5 },
  JPY: { code: 'JPY', symbol: '¥', label: 'JPY (¥)', locale: 'ja-JP', rate: 155.0 },
  CAD: { code: 'CAD', symbol: '$', label: 'CAD ($)', locale: 'en-CA', rate: 1.37 },
  AUD: { code: 'AUD', symbol: '$', label: 'AUD ($)', locale: 'en-AU', rate: 1.52 },
};

/**
 * Utility to convert a numerical amount from one currency to another using stored exchange rates.
 * 
 * @param {number} amount - Numerical amount to convert
 * @param {string} fromCode - Source currency code (e.g. 'USD')
 * @param {string} toCode - Target currency code (e.g. 'INR')
 * @returns {number} Converted numerical amount
 */
export const convertCurrency = (amount, fromCode = 'USD', toCode = 'USD') => {
  const num = Number(amount) || 0;
  if (!fromCode || !toCode || fromCode === toCode) return num;
  
  const fromRate = CURRENCIES[fromCode]?.rate || 1.0;
  const toRate = CURRENCIES[toCode]?.rate || 1.0;
  
  return (num / fromRate) * toRate;
};

/**
 * Utility function to format any numeric amount into a localized currency string.
 * 
 * @param {number} amount - Numerical value to format
 * @param {string} currencyCode - Target currency code key (e.g., 'USD', 'INR', 'EUR')
 * @param {boolean} convert - Whether to convert numerical value by exchange rate (default: false)
 * @param {string} fromCurrency - Source currency code if convert is true (default: 'USD')
 * @returns {string} Formatted currency string (e.g., "₹8,350.00")
 */
export const formatCurrency = (amount, currencyCode = 'USD', convert = false, fromCurrency = 'USD') => {
  // Ensure the amount is a valid number
  let num = Number(amount) || 0;
  
  // Get target currency metadata or default to USD
  const currencyInfo = CURRENCIES[currencyCode] || CURRENCIES.USD;
  
  // Optionally convert numeric amount if requested
  if (convert && fromCurrency !== currencyCode) {
    num = convertCurrency(num, fromCurrency, currencyCode);
  }
  
  // JPY typically uses 0 decimal places
  const fractionDigits = currencyInfo.code === 'JPY' ? 0 : 2;
  
  try {
    // Format using browser Intl.NumberFormat standards with target currency locale & code
    return new Intl.NumberFormat(currencyInfo.locale, {
      style: 'currency',
      currency: currencyInfo.code,
      maximumFractionDigits: fractionDigits,
    }).format(num);
  } catch (e) {
    // Fallback formatting if Intl API encounters errors
    return `${currencyInfo.symbol}${num.toFixed(fractionDigits)}`;
  }
};

