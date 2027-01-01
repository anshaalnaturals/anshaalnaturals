import type { Product, SocialAutomationSettings, StoreSettings } from '../types';
import { computeSalePricePkr } from '../config/sale.ts';

export const META_SITE_ORIGIN = 'https://anshaalnaturals.com';
export const META_FEED_XML_URL = `${META_SITE_ORIGIN}/meta-catalog.xml`;
export const META_FEED_CSV_URL = `${META_SITE_ORIGIN}/meta-catalog.csv`;
export const META_WHATSAPP_NUMBER = '923008421956';

export function buildProductOrderUrl(productId: string): string {
  return `${META_SITE_ORIGIN}/?product=${encodeURIComponent(productId)}#shop`;
}

export function buildWhatsAppOrderUrl(productName: string): string {
  const message = `Assalam-o-Alaikum, I want to order ${productName} from Anshaal Naturals.`;
  return `https://wa.me/${META_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export interface MetaCatalogRow {
  id: string;
  item_group_id: string;
  title: string;
  description: string;
  availability: 'in stock' | 'out of stock';
  condition: 'new';
  price: string;
  sale_price: string;
  link: string;
  image_link: string;
  brand: string;
  google_product_category: string;
  product_type: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function slugifyVariant(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function buildMetaCatalogRows(
  products: Product[],
  saleSettings: StoreSettings
): MetaCatalogRow[] {
  const rows: MetaCatalogRow[] = [];

  for (const product of products) {
    const availability = product.inStock === false ? 'out of stock' : 'in stock';
    const isBathSalt = product.id.includes('bath-salt');
    const googleCategory = isBathSalt
      ? 'Health & Beauty > Personal Care > Cosmetics > Bath & Body > Bath Additives'
      : 'Food, Beverages & Tobacco > Food Items > Seasonings & Spices';
    const imageUrl = product.image.startsWith('http')
      ? product.image
      : `${META_SITE_ORIGIN}${product.image}`;

    for (const variant of product.variants) {
      const basePkr = Math.max(0, Math.round(variant.pricePkr));
      const salePkr = computeSalePricePkr(basePkr, saleSettings);
      const hasDiscount =
        saleSettings.saleActive &&
        saleSettings.discountPercent > 0 &&
        salePkr < basePkr;

      rows.push({
        id: `${product.id}-${slugifyVariant(variant.label)}`.slice(0, 100),
        item_group_id: product.id,
        title: `${product.name} — ${variant.label}`,
        description: product.shortDescription,
        availability,
        condition: 'new',
        price: `${basePkr.toFixed(2)} PKR`,
        sale_price: hasDiscount ? `${salePkr.toFixed(2)} PKR` : '',
        link: `${META_SITE_ORIGIN}/?product=${encodeURIComponent(product.id)}#shop`,
        image_link: imageUrl,
        brand: 'Anshaal Naturals',
        google_product_category: googleCategory,
        product_type: product.category,
      });
    }
  }

  return rows;
}

const CSV_HEADERS: Array<keyof MetaCatalogRow> = [
  'id',
  'item_group_id',
  'title',
  'description',
  'availability',
  'condition',
  'price',
  'sale_price',
  'link',
  'image_link',
  'brand',
  'google_product_category',
  'product_type',
];

export function serializeMetaCatalogCsv(rows: MetaCatalogRow[]): string {
  const lines = [CSV_HEADERS.join(',')];
  for (const row of rows) {
    lines.push(CSV_HEADERS.map((key) => escapeCsvCell(row[key])).join(','));
  }
  return lines.join('\n') + '\n';
}

export function serializeMetaCatalogXml(rows: MetaCatalogRow[]): string {
  const itemsXml = rows
    .map((row) => {
      const saleTag = row.sale_price
        ? `\n      <g:sale_price>${escapeXml(row.sale_price)}</g:sale_price>`
        : '';
      return `    <item>
      <g:id>${escapeXml(row.id)}</g:id>
      <g:item_group_id>${escapeXml(row.item_group_id)}</g:item_group_id>
      <g:title>${escapeXml(row.title)}</g:title>
      <g:description>${escapeXml(row.description)}</g:description>
      <g:link>${escapeXml(row.link)}</g:link>
      <g:image_link>${escapeXml(row.image_link)}</g:image_link>
      <g:brand>${escapeXml(row.brand)}</g:brand>
      <g:condition>${escapeXml(row.condition)}</g:condition>
      <g:availability>${escapeXml(row.availability)}</g:availability>
      <g:price>${escapeXml(row.price)}</g:price>${saleTag}
      <g:google_product_category>${escapeXml(row.google_product_category)}</g:google_product_category>
      <g:product_type>${escapeXml(row.product_type)}</g:product_type>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Anshaal Naturals — Product Catalog</title>
    <link>${META_SITE_ORIGIN}/</link>
    <description>Pure homemade stone-ground spices, Khewra Himalayan pink salt, and mineral bath salt from Anshaal Naturals.</description>
${itemsXml}
  </channel>
</rss>
`;
}

export type SocialPostMode = 'product' | 'sale' | 'shipped';

export function buildSocialCaption(params: {
  product: Product;
  saleSettings: StoreSettings;
  mode: SocialPostMode;
  city?: string;
}): string {
  const { product, saleSettings, mode, city } = params;
  const firstVariant = product.variants[0];
  const basePrice = Math.round(firstVariant.pricePkr);
  const salePrice = computeSalePricePkr(basePrice, saleSettings);
  const saleOn =
    saleSettings.saleActive &&
    saleSettings.discountPercent > 0 &&
    salePrice < basePrice;
  const safeCity = city?.trim() || 'Lahore';

  const priceLine = saleOn
    ? `${firstVariant.label}: PKR ${salePrice.toLocaleString('en-US')} (was PKR ${basePrice.toLocaleString('en-US')} — ${saleSettings.discountPercent}% off with code ${saleSettings.promoCode})`
    : `${firstVariant.label}: PKR ${basePrice.toLocaleString('en-US')}`;

  const directBuyUrl = buildProductOrderUrl(product.id);
  const whatsappOrderUrl = buildWhatsAppOrderUrl(product.name);

  const footer = [
    `Cash on Delivery (Pakistan) · Free delivery over PKR 1,000 · Worldwide shipping`,
    `Instagram: Tap link in bio to order`,
    ``,
    `#AnshaalNaturals #PureSpices #HimalayanPinkSalt #HomemadeSpices #OrganicPakistan #KhewraSalt #PakistaniKitchen`,
  ].join('\n');

  if (mode === 'sale') {
    return [
      saleOn
        ? `${saleSettings.discountPercent}% OFF — ${product.name}`
        : `Fresh Batch Now Available — ${product.name}`,
      `Buy now: ${directBuyUrl}`,
      `WhatsApp order: ${whatsappOrderUrl}`,
      ``,
      `${product.shortDescription}`,
      `Origin: ${product.origin}`,
      `${priceLine}`,
      ``,
      footer,
    ].join('\n');
  }

  if (mode === 'shipped') {
    return [
      `Freshly packed & heading to ${safeCity}!`,
      `Order yours: ${directBuyUrl}`,
      `WhatsApp order: ${whatsappOrderUrl}`,
      ``,
      `Another sealed aroma-lock pouch of ${product.name} (${firstVariant.label}) is leaving our Punjab packing hub today. Zero fillers, zero dyes—just pure single-origin quality.`,
      `${priceLine}`,
      ``,
      footer,
    ].join('\n');
  }

  return [
    `${product.name} — Pure, Natural & Authentic`,
    `Buy now: ${directBuyUrl}`,
    `WhatsApp order: ${whatsappOrderUrl}`,
    ``,
    `${product.shortDescription}`,
    `Origin: ${product.origin}`,
    `${priceLine}`,
    ``,
    footer,
  ].join('\n');
}

export const DEFAULT_SOCIAL_AUTOMATION: SocialAutomationSettings = {
  webhookUrl: '',
  autoPostOnDispatch: false,
};

export function isValidSocialWebhookUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 300) return false;
  return /^https:\/\/[a-zA-Z0-9.-]+\/.+$/.test(trimmed);
}

export function resolvePublicImageUrl(imagePath: string): string {
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const normalized = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${META_SITE_ORIGIN}${normalized}`;
}

export async function sendSocialWebhook(params: {
  webhookUrl: string;
  caption: string;
  imageUrl: string;
  postType: SocialPostMode;
  productName: string;
  productId?: string;
  city?: string;
}): Promise<void> {
  const cleanUrl = params.webhookUrl.trim();
  if (!isValidSocialWebhookUrl(cleanUrl)) {
    throw new Error('Please save a valid Make.com HTTPS webhook URL first.');
  }

  const productLink = params.productId
    ? buildProductOrderUrl(params.productId)
    : `${META_SITE_ORIGIN}/#shop`;
  const whatsappUrl = buildWhatsAppOrderUrl(params.productName);

  // Send as application/x-www-form-urlencoded with mode: 'no-cors' so static
  // browser hosting posts directly to Make.com Custom Webhooks without hitting
  // OPTIONS preflight CORS rejections. Make automatically parses each field.
  const body = new URLSearchParams({
    caption: params.caption,
    image_url: resolvePublicImageUrl(params.imageUrl),
    link: productLink,
    whatsapp_url: whatsappUrl,
    post_type: params.postType,
    product_name: params.productName,
    city: params.city?.trim() || '',
    source: 'anshaal-naturals-admin',
    timestamp: new Date().toISOString(),
  });

  await fetch(cleanUrl, {
    method: 'POST',
    mode: 'no-cors',
    body,
  });
}
