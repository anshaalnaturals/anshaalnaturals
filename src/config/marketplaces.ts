/**
 * Official Marketplace Shop Links for Anshaal Naturals
 * ---------------------------------------------------
 * Replace the placeholder URLs below with your real store page links
 * on Amazon, eBay, Etsy, and Daraz whenever ready.
 */

export interface MarketplaceLink {
  id: 'amazon' | 'ebay' | 'etsy' | 'daraz';
  name: string;
  regionNote: string;
  tagline: string;
  url: string;
}

export const MARKETPLACE_LINKS: MarketplaceLink[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    regionNote: 'USA · UK · UAE · Europe',
    tagline: 'Prime & international fulfilled orders',
    url: 'https://www.amazon.com/',
  },
  {
    id: 'ebay',
    name: 'eBay',
    regionNote: 'Worldwide Shipping',
    tagline: 'Buyer-protected global parcels',
    url: 'https://www.ebay.com/',
  },
  {
    id: 'etsy',
    name: 'Etsy',
    regionNote: 'Artisan & Gift Boxes',
    tagline: 'Small-batch spice sets & bath salts',
    url: 'https://www.etsy.com/',
  },
  {
    id: 'daraz',
    name: 'Daraz',
    regionNote: 'Pakistan Nationwide',
    tagline: 'Fast local delivery & COD checkout',
    url: 'https://www.daraz.pk/',
  },
];
