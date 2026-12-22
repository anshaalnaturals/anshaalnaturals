/**
 * Launch Sale Configuration for Anshaal Naturals
 * ----------------------------------------------
 * Default storefront sale settings. Once the store owner saves changes
 * inside the Admin Panel, live Firestore settings automatically override
 * these defaults across every visitor's browser.
 */

import type { StoreSettings } from '../types';

export const LAUNCH_SALE_ACTIVE = true;
export const LAUNCH_DISCOUNT_PERCENT = 50;
export const LAUNCH_PROMO_CODE = 'LAUNCH50';
export const LAUNCH_END_ISO = '2027-01-20T23:59:59Z';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  saleActive: LAUNCH_SALE_ACTIVE,
  discountPercent: LAUNCH_DISCOUNT_PERCENT,
  promoCode: LAUNCH_PROMO_CODE,
  saleEndIso: LAUNCH_END_ISO,
};

export const FEATURED_SALE_PRODUCT_IDS = [
  'himalayan-pink-salt',
  'turmeric-powder-haldi',
  'complete-5-pouch-essentials-box',
] as const;

export function computeSalePricePkr(
  originalPricePkr: number,
  settings: StoreSettings = DEFAULT_STORE_SETTINGS
): number {
  if (!settings.saleActive || settings.discountPercent <= 0) {
    return originalPricePkr;
  }
  const pct = Math.max(0, Math.min(90, Math.round(settings.discountPercent)));
  return Math.round(originalPricePkr * (1 - pct / 100));
}

export function getSalePricePkr(originalPricePkr: number): number {
  return computeSalePricePkr(originalPricePkr, DEFAULT_STORE_SETTINGS);
}
