/**
 * Google AdSense Configuration for Anshaal Naturals
 * -------------------------------------------------
 * To activate live Google AdSense ads:
 * 1. Replace ADSENSE_CLIENT_ID below with your publisher ID (e.g. 'ca-pub-1234567890123456').
 * 2. Paste your Ad Unit Slot IDs from Google AdSense into each slot below.
 * 3. Uncomment the AdSense script line inside index.html and insert the same publisher ID.
 *
 * To hide the dashed preview boxes before approval, set SHOW_PLACEHOLDERS to false.
 */

export const ADSENSE_CLIENT_ID = 'ca-pub-9965665713083293';
export const SHOW_PLACEHOLDERS = false;

export interface AdSlotConfig {
  id: string;
  label: string;
  slotId: string;
  format: 'horizontal' | 'auto';
  sizeHint: string;
  minHeightClass: string;
}

export const AD_SLOTS = {
  topBanner: {
    id: 'top-banner',
    label: 'Top Storefront Banner',
    slotId: '',
    format: 'horizontal',
    sizeHint: 'Responsive Horizontal (e.g. 970×90 or 728×90)',
    minHeightClass: 'min-h-[96px] sm:min-h-[110px]',
  },
  midCatalogBanner: {
    id: 'mid-catalog-banner',
    label: 'Mid-Page Banner (Below Products)',
    slotId: '',
    format: 'horizontal',
    sizeHint: 'Responsive Display Banner',
    minHeightClass: 'min-h-[110px] sm:min-h-[130px]',
  },
  preFooterBanner: {
    id: 'pre-footer-banner',
    label: 'Pre-Footer Banner',
    slotId: '',
    format: 'horizontal',
    sizeHint: 'Responsive Display Banner',
    minHeightClass: 'min-h-[96px] sm:min-h-[110px]',
  },
} satisfies Record<string, AdSlotConfig>;
