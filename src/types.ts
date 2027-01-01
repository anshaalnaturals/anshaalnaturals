export type ProductCategory =
  | 'All Products'
  | 'Himalayan Pink Salt'
  | 'Pure Spices'
  | 'Homemade Blends'
  | 'Bundles';

export type CurrencyCode = 'PKR' | 'USD' | 'GBP' | 'AED' | 'EUR' | 'CAD';

export interface ProductVariant {
  label: string;
  pricePkr: number;
  weightGrams: number;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All Products'>;
  tag?: string;
  shortDescription: string;
  fullDescription: string;
  origin: string;
  image: string;
  purityNotes: string[];
  grindNote: string;
  variants: ProductVariant[];
  inStock?: boolean;
}

export interface StoreSettings {
  saleActive: boolean;
  discountPercent: number;
  promoCode: string;
  saleEndIso: string;
}

export interface ProductOverride {
  productId: string;
  inStock: boolean;
  variantPricesPkr: number[];
}

export interface SocialAutomationSettings {
  webhookUrl: string;
  autoPostOnDispatch: boolean;
}

export interface CategoryShowcaseItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  targetCategory: ProductCategory;
  searchHint?: string;
}

export interface ShippingRegion {
  id: string;
  tabLabel: string;
  regionName: string;
  citiesLine: string;
  transitTime: string;
  courier: string;
  ratePkr: number;
  rateNote: string;
  freeThresholdPkr?: number;
  acceptedPayments: string;
  paymentNote: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  location: string;
  productNote: string;
}

export interface CartItem {
  productId: string;
  variantLabel: string;
  unitPricePkr: number;
  name: string;
  image: string;
  origin: string;
  quantity: number;
}

export type PaymentMethod = 'cod' | 'bank';

export interface PlacedOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  regionId: string;
  regionName: string;
  paymentMethod: PaymentMethod;
  currency: CurrencyCode;
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  items: CartItem[];
  statusStep: number; // 0: Confirmed, 1: Packed, 2: Shipped, 3: Delivered
  courier: string;
  trackingCode: string;
}
