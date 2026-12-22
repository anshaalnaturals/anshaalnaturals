/**
 * Launch Sale Configuration for Anshaal Naturals
 * ----------------------------------------------
 * Set LAUNCH_SALE_ACTIVE to false anytime you want to end the 50% off launch offer
 * and return the entire storefront to regular prices automatically.
 */

export const LAUNCH_SALE_ACTIVE = true;
export const LAUNCH_DISCOUNT_PERCENT = 50;
export const LAUNCH_PROMO_CODE = 'LAUNCH50';
export const LAUNCH_END_ISO = '2027-01-20T23:59:59Z';

export const FEATURED_SALE_PRODUCT_IDS = [
  'himalayan-pink-salt',
  'turmeric-powder-haldi',
  'complete-5-pouch-essentials-box',
] as const;

export function getSalePricePkr(originalPricePkr: number): number {
  if (!LAUNCH_SALE_ACTIVE) return originalPricePkr;
  return Math.round(originalPricePkr * (1 - LAUNCH_DISCOUNT_PERCENT / 100));
}
