import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  CurrencyCode,
  PlacedOrder,
  ProductOverride,
  SocialAutomationSettings,
  StoreSettings,
} from '../types';

export const ADMIN_EMAIL = 'arhconstructionbuilders@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function formatPrivacyDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Customer';
  if (parts.length === 1) return parts[0].slice(0, 60);
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`.slice(0, 60);
}

export interface PublicOrderTracking {
  orderId: string;
  displayName: string;
  city: string;
  regionName: string;
  statusStep: number;
  courier: string;
  trackingCode: string;
  itemCount: number;
  totalPkr: number;
  currency: CurrencyCode;
  itemSummaries: {
    name: string;
    variantLabel: string;
    quantity: number;
    image: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

function clamp(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function createOrderInCloud(
  order: PlacedOrder,
  ownerUid = ''
): Promise<boolean> {
  const orderId = order.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    const boundedItems = order.items.slice(0, 20).map((item) => ({
      productId: clamp(item.productId, 80),
      variantLabel: clamp(item.variantLabel, 80),
      unitPricePkr: Number(item.unitPricePkr) || 0,
      name: clamp(item.name, 140),
      image: clamp(item.image, 260),
      origin: clamp(item.origin, 120),
      quantity: Math.max(1, Math.min(999, Math.round(item.quantity))),
    }));

    const itemCount = Math.max(
      1,
      Math.min(
        500,
        boundedItems.reduce((sum, item) => sum + item.quantity, 0)
      )
    );

    batch.set(doc(db, 'orders', orderId), {
      orderId,
      ownerUid: clamp(ownerUid, 128),
      customerName: clamp(order.customerName, 120) || 'Customer',
      phone: clamp(order.phone, 40),
      email: clamp(order.email, 160),
      address: clamp(order.address, 300),
      city: clamp(order.city, 100),
      postalCode: clamp(order.postalCode, 30),
      regionId: clamp(order.regionId, 40),
      regionName: clamp(order.regionName, 100),
      paymentMethod: order.paymentMethod,
      currency: order.currency,
      subtotalPkr: Number(order.subtotalPkr) || 0,
      shippingPkr: Number(order.shippingPkr) || 0,
      totalPkr: Number(order.totalPkr) || 0,
      items: boundedItems,
      statusStep: 0,
      courier: clamp(order.courier, 100) || 'TCS / Leopards Express',
      trackingCode: clamp(order.trackingCode, 80) || orderId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'orderTracking', orderId), {
      orderId,
      displayName: formatPrivacyDisplayName(order.customerName),
      city: clamp(order.city, 100),
      regionName: clamp(order.regionName, 100),
      statusStep: 0,
      courier: clamp(order.courier, 100) || 'TCS / Leopards Express',
      trackingCode: clamp(order.trackingCode, 80) || orderId,
      itemCount,
      totalPkr: Number(order.totalPkr) || 0,
      currency: order.currency,
      itemSummaries: boundedItems.slice(0, 10).map((item) => ({
        name: item.name,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        image: item.image,
      })),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateOrderStatusInCloud(
  orderId: string,
  updates: {
    statusStep: number;
    courier: string;
    trackingCode: string;
  }
): Promise<void> {
  const safeId = orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const path = `orders/${safeId}`;
  const cleanStep = Math.max(0, Math.min(3, Math.round(updates.statusStep)));
  const cleanCourier = clamp(updates.courier, 100) || 'TCS Express';
  const cleanTracking = clamp(updates.trackingCode, 80) || safeId;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', safeId), {
      statusStep: cleanStep,
      courier: cleanCourier,
      trackingCode: cleanTracking,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orderTracking', safeId), {
      statusStep: cleanStep,
      courier: cleanCourier,
      trackingCode: cleanTracking,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderInCloud(orderId: string): Promise<void> {
  const safeId = orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const path = `orders/${safeId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'orders', safeId));
    batch.delete(doc(db, 'orderTracking', safeId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

export function mapDocToPlacedOrder(data: Record<string, unknown>): PlacedOrder {
  return {
    orderId: String(data.orderId ?? ''),
    createdAt: toIsoDate(data.createdAt),
    customerName: String(data.customerName ?? ''),
    phone: String(data.phone ?? ''),
    email: String(data.email ?? ''),
    address: String(data.address ?? ''),
    city: String(data.city ?? ''),
    postalCode: String(data.postalCode ?? ''),
    regionId: String(data.regionId ?? 'pakistan'),
    regionName: String(data.regionName ?? ''),
    paymentMethod: (data.paymentMethod as PlacedOrder['paymentMethod']) ?? 'cod',
    currency: (data.currency as CurrencyCode) ?? 'PKR',
    subtotalPkr: Number(data.subtotalPkr ?? 0),
    shippingPkr: Number(data.shippingPkr ?? 0),
    totalPkr: Number(data.totalPkr ?? 0),
    items: Array.isArray(data.items) ? (data.items as PlacedOrder['items']) : [],
    statusStep: Number(data.statusStep ?? 0),
    courier: String(data.courier ?? ''),
    trackingCode: String(data.trackingCode ?? ''),
  };
}

export function mapDocToPublicTracking(
  data: Record<string, unknown>
): PublicOrderTracking {
  return {
    orderId: String(data.orderId ?? ''),
    displayName: String(data.displayName ?? 'Customer'),
    city: String(data.city ?? ''),
    regionName: String(data.regionName ?? ''),
    statusStep: Number(data.statusStep ?? 0),
    courier: String(data.courier ?? ''),
    trackingCode: String(data.trackingCode ?? ''),
    itemCount: Number(data.itemCount ?? 1),
    totalPkr: Number(data.totalPkr ?? 0),
    currency: (data.currency as CurrencyCode) ?? 'PKR',
    itemSummaries: Array.isArray(data.itemSummaries)
      ? (data.itemSummaries as PublicOrderTracking['itemSummaries'])
      : [],
    createdAt: toIsoDate(data.createdAt),
    updatedAt: toIsoDate(data.updatedAt),
  };
}

export async function fetchPublicTrackingById(
  orderId: string
): Promise<PublicOrderTracking | null> {
  const safeId = orderId.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!safeId) return null;
  const path = `orderTracking/${safeId}`;
  try {
    const snap = await getDoc(doc(db, 'orderTracking', safeId));
    if (!snap.exists()) return null;
    return mapDocToPublicTracking(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchRecentPublicTracking(
  maxCount = 6
): Promise<PublicOrderTracking[]> {
  const path = 'orderTracking';
  const safeLimit = Math.max(1, Math.min(20, Math.round(maxCount) || 6));
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(safeLimit)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) =>
      mapDocToPublicTracking(d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  const path = 'storeSettings/main';
  try {
    const snap = await getDoc(doc(db, 'storeSettings', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      saleActive: Boolean(data.saleActive),
      discountPercent: Math.max(
        0,
        Math.min(90, Math.round(Number(data.discountPercent ?? 0)))
      ),
      promoCode: clamp(String(data.promoCode ?? 'LAUNCH50'), 32) || 'LAUNCH50',
      saleEndIso:
        clamp(String(data.saleEndIso ?? '2027-01-20T23:59:59Z'), 64) ||
        '2027-01-20T23:59:59Z',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const path = 'storeSettings/main';
  const cleanDiscount = Math.max(
    0,
    Math.min(90, Math.round(Number(settings.discountPercent) || 0))
  );
  const cleanCode = clamp(settings.promoCode, 32).toUpperCase() || 'LAUNCH50';
  const cleanEndIso =
    clamp(settings.saleEndIso, 64) || '2027-01-20T23:59:59Z';
  try {
    await setDoc(doc(db, 'storeSettings', 'main'), {
      saleActive: Boolean(settings.saleActive),
      discountPercent: cleanDiscount,
      promoCode: cleanCode,
      saleEndIso: cleanEndIso,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchProductOverrides(): Promise<
  Record<string, ProductOverride>
> {
  const path = 'productOverrides';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    const result: Record<string, ProductOverride> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as Record<string, unknown>;
      const productId = String(data.productId ?? d.id);
      const prices = Array.isArray(data.variantPricesPkr)
        ? data.variantPricesPkr
            .slice(0, 10)
            .map((p) => Math.max(0, Math.min(10000000, Math.round(Number(p) || 0))))
        : [];
      if (productId && prices.length > 0) {
        result[productId] = {
          productId,
          inStock: data.inStock !== false,
          variantPricesPkr: prices,
        };
      }
    });
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProductOverride(
  override: ProductOverride
): Promise<void> {
  const safeId = override.productId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `productOverrides/${safeId}`;
  const cleanPrices = override.variantPricesPkr
    .slice(0, 10)
    .map((p) => Math.max(0, Math.min(10000000, Math.round(Number(p) || 0))));
  try {
    await setDoc(doc(db, 'productOverrides', safeId), {
      productId: safeId,
      inStock: Boolean(override.inStock),
      variantPricesPkr: cleanPrices,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductOverride(productId: string): Promise<void> {
  const safeId = productId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `productOverrides/${safeId}`;
  try {
    await deleteDoc(doc(db, 'productOverrides', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSocialAutomationSettings(): Promise<SocialAutomationSettings | null> {
  const path = 'adminConfig/socialAutomation';
  try {
    const snap = await getDoc(doc(db, 'adminConfig', 'socialAutomation'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      webhookUrl: clamp(String(data.webhookUrl ?? ''), 300),
      autoPostOnDispatch: Boolean(data.autoPostOnDispatch),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSocialAutomationSettings(
  settings: SocialAutomationSettings
): Promise<void> {
  const path = 'adminConfig/socialAutomation';
  const cleanUrl = clamp(settings.webhookUrl, 300);
  if (cleanUrl && !/^https:\/\/[a-zA-Z0-9.-]+\/.+$/.test(cleanUrl)) {
    throw new Error('Webhook URL must start with https://');
  }
  try {
    await setDoc(doc(db, 'adminConfig', 'socialAutomation'), {
      webhookUrl: cleanUrl,
      autoPostOnDispatch: Boolean(settings.autoPostOnDispatch),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
