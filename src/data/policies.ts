export type InfoPageId = 'refunds' | 'privacy' | 'terms' | 'about' | 'contact';

export interface InfoPageMeta {
  id: InfoPageId;
  path: string;
  label: string;
  kicker: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
}

export const INFO_PAGES: Record<InfoPageId, InfoPageMeta> = {
  about: {
    id: 'about',
    path: '/about',
    label: 'About us',
    kicker: 'Our Heritage',
    title: 'About Anshaal Naturals',
    seoTitle: 'About Us — Our Farm Sourcing & Purity | Anshaal Naturals',
    metaDescription:
      'Learn how Anshaal Naturals sources whole Punjab spices and Khewra Himalayan pink salt, mills in small batches, and packs fresh in aroma-lock pouches.',
  },
  contact: {
    id: 'contact',
    path: '/contact',
    label: 'Contact us',
    kicker: 'We Are Here to Help',
    title: 'Contact Us',
    seoTitle: 'Contact Us — Orders, Support & Bulk Inquiries | Anshaal Naturals',
    metaDescription:
      'Reach Anshaal Naturals customer care via WhatsApp (+92 300 8421956), email (care@anshaalnaturals.com), or our direct message form.',
  },
  privacy: {
    id: 'privacy',
    path: '/privacy-policy',
    label: 'Privacy Policy',
    kicker: 'Your Data & Advertising Disclosure',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy & Cookie Disclosure | Anshaal Naturals',
    metaDescription:
      'Read how Anshaal Naturals protects customer order data, uses cookies, and works with Google AdSense third-party advertising services.',
  },
  terms: {
    id: 'terms',
    path: '/terms',
    label: 'Terms & Conditions',
    kicker: 'Store Terms',
    title: 'Terms & Conditions',
    seoTitle: 'Terms & Conditions | Anshaal Naturals',
    metaDescription:
      'Store terms covering PKR base pricing, promotions, domestic and international shipping, COD and bank transfer payments, and natural spice variations.',
  },
  refunds: {
    id: 'refunds',
    path: '/refund-policy',
    label: 'Refund and Returns Policy',
    kicker: 'Customer Guarantee',
    title: 'Refund and Returns Policy',
    seoTitle: 'Refund & Returns Policy | Anshaal Naturals',
    metaDescription:
      'Our 7-day Pakistan and 14-day international return guarantee for unopened spice and Himalayan salt pouches, plus 48-hour damaged-item replacement.',
  },
};

export const INFO_PAGE_LIST: InfoPageMeta[] = [
  INFO_PAGES.refunds,
  INFO_PAGES.privacy,
  INFO_PAGES.terms,
  INFO_PAGES.about,
  INFO_PAGES.contact,
];

export function getInfoPageByPath(pathname: string): InfoPageMeta | undefined {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return INFO_PAGE_LIST.find((p) => p.path === normalized);
}
