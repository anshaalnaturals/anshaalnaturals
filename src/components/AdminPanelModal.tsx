import { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  Check,
  LogOut,
  MessageCircle,
  Package,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AdminMetaSocialTab } from './AdminMetaSocialTab';
import { PRODUCTS, formatMoney } from '../data/catalog';
import { DEFAULT_STORE_SETTINGS, computeSalePricePkr } from '../config/sale';
import {
  DEFAULT_SOCIAL_AUTOMATION,
  buildSocialCaption,
  isValidSocialWebhookUrl,
  sendSocialWebhook,
} from '../lib/metaCatalog';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  checkIsAdminUser,
  db,
  deleteOrderInCloud,
  deleteProductOverride,
  fetchSocialAutomationSettings,
  googleProvider,
  handleFirestoreError,
  mapDocToPlacedOrder,
  saveProductOverride,
  saveStoreSettings,
  updateOrderStatusInCloud,
} from '../lib/firebase';
import type {
  PlacedOrder,
  Product,
  ProductOverride,
  SocialAutomationSettings,
  StoreSettings,
} from '../types';

interface AdminPanelModalProps {
  open: boolean;
  saleSettings: StoreSettings;
  productOverrides: Record<string, ProductOverride>;
  onStoreSettingsChange: (next: StoreSettings) => void;
  onProductOverridesChange: (next: Record<string, ProductOverride>) => void;
  onClose: () => void;
}

const STATUS_STEPS = [
  'Order Confirmed',
  'Freshly Packed & Sealed',
  'Dispatched with Courier',
  'Delivered',
] as const;

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Cash on Delivery (COD)',
  bank: 'Bank Transfer / IBAN / Raast',
  payfast: 'Bank Transfer (Legacy)',
};

function cleanWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

interface AdminOrderRowProps {
  order: PlacedOrder;
  products: Product[];
  saleSettings: StoreSettings;
  socialAutomation: SocialAutomationSettings;
}

function AdminOrderRow({
  order,
  products,
  saleSettings,
  socialAutomation,
}: AdminOrderRowProps) {
  const [statusStep, setStatusStep] = useState(order.statusStep);
  const [courier, setCourier] = useState(order.courier);
  const [trackingCode, setTrackingCode] = useState(order.trackingCode);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [socialSentNotice, setSocialSentNotice] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setStatusStep(order.statusStep);
    setCourier(order.courier);
    setTrackingCode(order.trackingCode);
  }, [order.statusStep, order.courier, order.trackingCode]);

  const hasChanges =
    statusStep !== order.statusStep ||
    courier.trim() !== order.courier.trim() ||
    trackingCode.trim() !== order.trackingCode.trim();

  const handleSave = async () => {
    const movedToDispatched = order.statusStep !== 2 && statusStep === 2;
    setSaving(true);
    setSaveError('');
    setSavedNotice(false);
    setSocialSentNotice(false);
    try {
      await updateOrderStatusInCloud(order.orderId, {
        statusStep,
        courier,
        trackingCode,
      });

      if (
        movedToDispatched &&
        socialAutomation.autoPostOnDispatch &&
        isValidSocialWebhookUrl(socialAutomation.webhookUrl)
      ) {
        const firstProductId = order.items[0]?.productId;
        const matchedProduct =
          products.find((p) => p.id === firstProductId) ?? products[0];
        if (matchedProduct) {
          const safeCity = order.city.trim() || 'Pakistan';
          try {
            await sendSocialWebhook({
              webhookUrl: socialAutomation.webhookUrl,
              caption: buildSocialCaption({
                product: matchedProduct,
                saleSettings,
                mode: 'shipped',
                city: safeCity,
              }),
              imageUrl: matchedProduct.image,
              postType: 'shipped',
              productName: matchedProduct.name,
              productId: matchedProduct.id,
              city: safeCity,
            });
            setSocialSentNotice(true);
            window.setTimeout(() => setSocialSentNotice(false), 4500);
          } catch {
            // Do not fail order status save if Make.com webhook is unreachable
          }
        }
      }

      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2600);
    } catch {
      setSaveError('Could not save update. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteOrderInCloud(order.orderId);
    } catch {
      setSaveError('Could not delete order.');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const waPhone = cleanWhatsAppPhone(order.phone);
  const statusLabel = STATUS_STEPS[statusStep] ?? STATUS_STEPS[0];
  const waText = encodeURIComponent(
    `Assalam-o-Alaikum ${order.customerName}, update on your Anshaal Naturals order ${order.orderId}:\nStatus: ${statusLabel}\nCourier: ${courier}\nTracking Code: ${trackingCode}\nThank you for shopping with us!`
  );

  const dateText = new Date(order.createdAt).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <article className="rounded-xl border border-[#E7DDD0] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[15px] font-semibold text-[#261E19]">
              {order.orderId}
            </span>
            <span aria-hidden="true" className="text-[#C4B7A8]">
              ·
            </span>
            <span className="text-[12.5px] text-[#6D6258]">{dateText}</span>
          </div>
          <p className="mt-1 text-[13.5px] font-medium text-[#261E19]">
            {order.customerName}
            <span aria-hidden="true" className="mx-1.5 text-[#C4B7A8]">
              ·
            </span>
            <span className="font-normal text-[#5B5047]">{order.city}</span>
          </p>
        </div>

        <div className="text-right">
          <p className="text-[16px] font-semibold tabular-nums text-[#261E19]">
            {formatMoney(order.totalPkr, order.currency)}
          </p>
          <p className="mt-0.5 text-[12px] text-[#7A6F65]">
            {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
          </p>
        </div>
      </div>

      {/* Buyer contact & items */}
      <div className="mt-4 grid grid-cols-1 gap-4 text-[13px] md:grid-cols-2">
        <div className="space-y-1 text-[#4E433B]">
          <p>
            <span className="font-medium text-[#261E19]">Phone:</span> {order.phone}
          </p>
          <p>
            <span className="font-medium text-[#261E19]">Email:</span> {order.email}
          </p>
          <p>
            <span className="font-medium text-[#261E19]">Address:</span> {order.address},{' '}
            {order.city} ({order.postalCode}), {order.regionName}
          </p>
        </div>

        <div>
          <p className="font-medium text-[#261E19]">Items</p>
          <ul className="mt-1 space-y-1 text-[#4E433B]">
            {order.items.map((item) => (
              <li
                key={`${order.orderId}-${item.productId}-${item.variantLabel}`}
                className="flex justify-between gap-2"
              >
                <span className="truncate">
                  {item.name} ({item.variantLabel} × {item.quantity})
                </span>
                <span className="shrink-0 tabular-nums text-[#261E19]">
                  {formatMoney(item.unitPricePkr * item.quantity, order.currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Status Step Controls */}
      <div className="mt-5 border-t border-[#F0E9DF] pt-4">
        <p className="text-[12px] font-semibold text-[#261E19]">
          Order Status (visible live to buyer in Track Order)
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {STATUS_STEPS.map((label, idx) => {
            const active = statusStep === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStatusStep(idx)}
                className={`rounded-lg border px-3 py-2 text-left text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#9E3E1F] bg-[#9E3E1F] text-white'
                    : 'border-[#E3DBD0] bg-[#FAF8F4] text-[#4A3E36] hover:border-[#9E3E1F]/60 hover:bg-white'
                }`}
              >
                <span className="tabular-nums">{idx + 1}.</span> {label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`courier-${order.orderId}`}
              className="block text-[12px] font-medium text-[#5B5047]"
            >
              Courier Name
            </label>
            <input
              id={`courier-${order.orderId}`}
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              placeholder="e.g. TCS Express / DHL"
              className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 text-[13px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor={`track-${order.orderId}`}
              className="block text-[12px] font-medium text-[#5B5047]"
            >
              Tracking Code
            </label>
            <input
              id={`track-${order.orderId}`}
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value)}
              placeholder="e.g. TCS-884120934"
              className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 font-mono text-[13px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {saveError && (
          <p className="mt-2.5 text-[12px] font-medium text-[#9E3E1F]">{saveError}</p>
        )}
        {socialSentNotice && (
          <p className="mt-2.5 text-[12px] font-medium text-[#2F5330]">
            Privacy-safe city-only dispatch post sent to Make.com!
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving || !hasChanges}
              onClick={handleSave}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors ${
                saving || !hasChanges
                  ? 'cursor-not-allowed bg-[#E8DFD2] text-[#84786E]'
                  : 'cursor-pointer bg-[#9E3E1F] text-white hover:bg-[#843218]'
              }`}
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Saved Live</span>
                </>
              ) : saving ? (
                <span>Saving...</span>
              ) : (
                <span>Save Update</span>
              )}
            </button>

            {waPhone.length >= 8 && (
              <a
                href={`https://wa.me/${waPhone}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8DEC6] bg-[#EFF6EE] px-3.5 py-2 text-[12.5px] font-semibold text-[#2F5330] transition-colors hover:bg-[#E2EFE0]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Buyer</span>
              </a>
            )}
          </div>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-[#7A3F1A]">Delete order?</span>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="rounded-md bg-[#B91C1C] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-md border border-[#E3DBD0] px-2.5 py-1.5 text-[12px] text-[#4A3E36] hover:bg-[#F3ECE2] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete order ${order.orderId}`}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#84786E] transition-colors hover:bg-[#FDF2F2] hover:text-[#B91C1C] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function toDateInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '2027-01-20';
  return d.toISOString().slice(0, 10);
}

interface AdminProductRowProps {
  product: Product;
  override?: ProductOverride;
  saleSettings: StoreSettings;
  onSaved: (productId: string, next: ProductOverride | null) => void;
}

function AdminProductRow({
  product,
  override,
  saleSettings,
  onSaved,
}: AdminProductRowProps) {
  const basePrices = product.variants.map((v) => v.pricePkr);
  const currentPrices =
    override && override.variantPricesPkr.length === product.variants.length
      ? override.variantPricesPkr
      : basePrices;
  const currentInStock = override ? override.inStock : true;

  const [inStock, setInStock] = useState(currentInStock);
  const [prices, setPrices] = useState<string[]>(() =>
    currentPrices.map((p) => String(p))
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const nextPrices =
      override && override.variantPricesPkr.length === product.variants.length
        ? override.variantPricesPkr
        : product.variants.map((v) => v.pricePkr);
    setInStock(override ? override.inStock : true);
    setPrices(nextPrices.map((p) => String(p)));
  }, [override, product.variants]);

  const numericPrices = prices.map((val, idx) => {
    const parsed = Math.round(Number(val));
    return Number.isFinite(parsed) && parsed >= 0
      ? Math.min(10000000, parsed)
      : currentPrices[idx] ?? 0;
  });

  const hasChanges =
    inStock !== currentInStock ||
    numericPrices.some((p, idx) => p !== (currentPrices[idx] ?? 0));

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSavedNotice(false);
    const next: ProductOverride = {
      productId: product.id,
      inStock,
      variantPricesPkr: numericPrices,
    };
    try {
      await saveProductOverride(next);
      onSaved(product.id, next);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    } catch {
      setError('Could not save product. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setError('');
    try {
      await deleteProductOverride(product.id);
      onSaved(product.id, null);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    } catch {
      setError('Could not reset product.');
    } finally {
      setSaving(false);
    }
  };

  const saleActive = saleSettings.saleActive && saleSettings.discountPercent > 0;

  return (
    <article className="rounded-xl border border-[#E7DDD0] bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="h-20 w-[60px] shrink-0 rounded-lg bg-[#1A1614] object-cover"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="font-serif text-[17px] font-medium text-[#261E19]">
                {product.name}
              </h4>
              <p className="text-[12px] text-[#7A6F65]">
                {product.category}
                {override ? ' · Custom override active' : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setInStock((prev) => !prev)}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                inStock
                  ? 'border-[#C8DEC6] bg-[#EFF6EE] text-[#2F5330] hover:bg-[#E2EFE0]'
                  : 'border-[#E6C9BC] bg-[#FDF1EC] text-[#9E3E1F] hover:bg-[#F9E3DA]'
              }`}
            >
              {inStock ? 'In Stock' : 'Out of Stock'}
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {product.variants.map((variant, idx) => {
              const regularVal = numericPrices[idx] ?? variant.pricePkr;
              const liveSaleVal = computeSalePricePkr(regularVal, saleSettings);
              return (
                <div
                  key={variant.label}
                  className="rounded-lg border border-[#EFE8DE] bg-[#FAF8F4] p-2.5"
                >
                  <label
                    htmlFor={`price-${product.id}-${idx}`}
                    className="block text-[11.5px] font-medium text-[#5B5047]"
                  >
                    {variant.label} (Regular PKR)
                  </label>
                  <input
                    id={`price-${product.id}-${idx}`}
                    type="number"
                    min={0}
                    max={10000000}
                    value={prices[idx] ?? String(variant.pricePkr)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPrices((prev) =>
                        prev.map((item, i) => (i === idx ? val : item))
                      );
                    }}
                    className="mt-1 w-full rounded-md border border-[#DFD6CA] bg-white px-2.5 py-1.5 text-[13px] font-medium tabular-nums focus:border-[#9E3E1F] focus:outline-none"
                  />
                  {saleActive && (
                    <p className="mt-1 text-[11px] text-[#9E3E1F]">
                      Live sale price:{' '}
                      <span className="font-semibold tabular-nums">
                        {formatMoney(liveSaleVal, 'PKR')}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {error && (
            <p className="mt-2 text-[12px] font-medium text-[#9E3E1F]">{error}</p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving || !hasChanges}
              onClick={handleSave}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${
                saving || !hasChanges
                  ? 'cursor-not-allowed bg-[#E8DFD2] text-[#84786E]'
                  : 'cursor-pointer bg-[#9E3E1F] text-white hover:bg-[#843218]'
              }`}
            >
              {savedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Saved</span>
                </>
              ) : saving ? (
                <span>Saving...</span>
              ) : (
                <span>Save Product</span>
              )}
            </button>

            {override && (
              <button
                type="button"
                disabled={saving}
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E3DBD0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#5B5047] transition-colors hover:bg-[#F3ECE2] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset to Default</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function AdminPanelModal({
  open,
  saleSettings,
  productOverrides,
  onStoreSettingsChange,
  onProductOverridesChange,
  onClose,
}: AdminPanelModalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'orders' | 'catalog' | 'social'>('orders');
  const [orders, setOrders] = useState<PlacedOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [filterStep, setFilterStep] = useState<'all' | 0 | 1 | 2 | 3>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [draftSaleActive, setDraftSaleActive] = useState(saleSettings.saleActive);
  const [draftDiscount, setDraftDiscount] = useState(
    String(saleSettings.discountPercent)
  );
  const [draftPromoCode, setDraftPromoCode] = useState(saleSettings.promoCode);
  const [draftEndDate, setDraftEndDate] = useState(() =>
    toDateInputValue(saleSettings.saleEndIso)
  );
  const [savingSale, setSavingSale] = useState(false);
  const [saleSavedNotice, setSaleSavedNotice] = useState(false);
  const [saleError, setSaleError] = useState('');
  const [socialAutomation, setSocialAutomation] =
    useState<SocialAutomationSettings>(DEFAULT_SOCIAL_AUTOMATION);

  useEffect(() => {
    setDraftSaleActive(saleSettings.saleActive);
    setDraftDiscount(String(saleSettings.discountPercent));
    setDraftPromoCode(saleSettings.promoCode);
    setDraftEndDate(toDateInputValue(saleSettings.saleEndIso));
  }, [saleSettings]);

  const effectiveProducts = useMemo<Product[]>(() => {
    return PRODUCTS.map((product) => {
      const override = productOverrides[product.id];
      if (!override) return product;
      const mergedVariants = product.variants.map((variant, idx) => ({
        ...variant,
        pricePkr: override.variantPricesPkr[idx] ?? variant.pricePkr,
      }));
      return {
        ...product,
        inStock: override.inStock,
        variants: mergedVariants,
      };
    });
  }, [productOverrides]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setIsAdmin(false);
        setOrders([]);
        setCheckingRole(false);
        return;
      }
      setCheckingRole(true);
      void checkIsAdminUser(currentUser).then((ok) => {
        setIsAdmin(ok);
        setCheckingRole(false);
      });
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!open || !authReady || !isAdmin || !user) return;
    setLoadingOrders(true);
    const path = 'orders';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) =>
          mapDocToPlacedOrder(d.data() as Record<string, unknown>)
        );
        setOrders(list);
        setLoadingOrders(false);
      },
      (error) => {
        setLoadingOrders(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [open, authReady, isAdmin, user]);

  useEffect(() => {
    if (!open || !authReady || !isAdmin || !user) return;
    let active = true;
    void fetchSocialAutomationSettings()
      .then((settings) => {
        if (active && settings) {
          setSocialAutomation(settings);
        }
      })
      .catch(() => {
        // Leave default disabled settings if doc does not exist yet
      });
    return () => {
      active = false;
    };
  }, [open, authReady, isAdmin, user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const counts = useMemo(() => {
    return [0, 1, 2, 3].map(
      (step) => orders.filter((o) => o.statusStep === step).length
    );
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (filterStep !== 'all' && o.statusStep !== filterStep) return false;
      if (!q) return true;
      return (
        o.orderId.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.trackingCode.toLowerCase().includes(q)
      );
    });
  }, [orders, filterStep, searchQuery]);

  if (!open) return null;

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Google Sign-In was cancelled.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveSaleSettings = async () => {
    setSavingSale(true);
    setSaleError('');
    setSaleSavedNotice(false);
    const parsedDiscount = Math.max(
      0,
      Math.min(90, Math.round(Number(draftDiscount) || 0))
    );
    const cleanCode = draftPromoCode.trim().toUpperCase().slice(0, 32) || 'LAUNCH50';
    const nextIso = draftEndDate
      ? `${draftEndDate}T23:59:59Z`
      : DEFAULT_STORE_SETTINGS.saleEndIso;
    const nextSettings: StoreSettings = {
      saleActive: draftSaleActive,
      discountPercent: parsedDiscount,
      promoCode: cleanCode,
      saleEndIso: nextIso,
    };
    try {
      await saveStoreSettings(nextSettings);
      onStoreSettingsChange(nextSettings);
      setSaleSavedNotice(true);
      window.setTimeout(() => setSaleSavedNotice(false), 2600);
    } catch {
      setSaleError('Could not save sale settings. Please try again.');
    } finally {
      setSavingSale(false);
    }
  };

  const handleProductOverrideSaved = (
    productId: string,
    next: ProductOverride | null
  ) => {
    const updated = { ...productOverrides };
    if (next) {
      updated[productId] = next;
    } else {
      delete updated[productId];
    }
    onProductOverridesChange(updated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120E]/70 p-3 backdrop-blur-[2px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Store Admin Panel"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-[920px] overflow-y-auto rounded-2xl border border-[#E7E0D6] bg-[#FAF8F4] p-5 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Admin Panel"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#564B43] transition-colors hover:bg-[#F3ECE2] hover:text-[#261E19] cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <p className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#9E3E1F]">
          <ShieldCheck className="h-4 w-4" />
          <span>Anshaal Naturals Admin</span>
        </p>
        <h2 className="mt-1 font-serif text-[26px] font-medium text-[#261E19]">
          Order Management Panel
        </h2>

        {!authReady || checkingRole ? (
          <div className="py-12 text-center text-[14px] text-[#6D6258]">
            Checking administrator access...
          </div>
        ) : !user ? (
          <div className="mt-6 rounded-2xl border border-[#E7DDD0] bg-white p-8 text-center">
            <h3 className="font-serif text-[22px] font-medium text-[#261E19]">
              Store Owner Sign-In
            </h3>
            <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-relaxed text-[#5B5047]">
              Sign in with your Google account (<strong>{ADMIN_EMAIL}</strong>) to view
              incoming orders, add real courier tracking codes, and update delivery
              statuses live.
            </p>
            {authError && (
              <p className="mt-3 text-[12.5px] font-medium text-[#9E3E1F]">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={handleSignIn}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#9E3E1F] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="mt-6 rounded-2xl border border-[#E7DDD0] bg-white p-8 text-center">
            <h3 className="font-serif text-[22px] font-medium text-[#261E19]">
              Access Restricted
            </h3>
            <p className="mx-auto mt-2 max-w-[460px] text-[14px] leading-relaxed text-[#5B5047]">
              You are signed in as <strong>{user.email}</strong>. Only the authorized
              store owner account (<strong>{ADMIN_EMAIL}</strong>) can manage orders.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-white px-5 py-2.5 text-[13.5px] font-medium text-[#261E19] transition-colors hover:bg-[#F3ECE2] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="mt-5">
            {/* Top admin tab bar + Sign Out */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DDD0] pb-4">
              <div className="flex flex-wrap gap-1 rounded-lg bg-[#EFE7DC] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                    activeTab === 'orders'
                      ? 'bg-[#261E19] text-white'
                      : 'text-[#4F443C] hover:bg-white/60 hover:text-[#261E19]'
                  }`}
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>Orders ({orders.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                    activeTab === 'catalog'
                      ? 'bg-[#261E19] text-white'
                      : 'text-[#4F443C] hover:bg-white/60 hover:text-[#261E19]'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                  <span>Prices, Stock &amp; Sale</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('social')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                    activeTab === 'social'
                      ? 'bg-[#261E19] text-white'
                      : 'text-[#4F443C] hover:bg-white/60 hover:text-[#261E19]'
                  }`}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Facebook &amp; IG</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#4A3E36] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {activeTab === 'orders' ? (
              <>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-[#5B5047]">
                  <span className="font-semibold tabular-nums text-[#261E19]">
                    {orders.length} total order{orders.length === 1 ? '' : 's'}
                  </span>
                  <span aria-hidden="true" className="text-[#C4B7A8]">
                    ·
                  </span>
                  <span className="tabular-nums">{counts[0]} Confirmed</span>
                  <span aria-hidden="true" className="text-[#C4B7A8]">
                    ·
                  </span>
                  <span className="tabular-nums">{counts[1]} Packed</span>
                  <span aria-hidden="true" className="text-[#C4B7A8]">
                    ·
                  </span>
                  <span className="tabular-nums">{counts[2]} Dispatched</span>
                  <span aria-hidden="true" className="text-[#C4B7A8]">
                    ·
                  </span>
                  <span className="tabular-nums">{counts[3]} Delivered</span>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-1 rounded-lg bg-[#EFE7DC] p-1">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 0, label: 'Confirmed' },
                        { id: 1, label: 'Packed' },
                        { id: 2, label: 'Dispatched' },
                        { id: 3, label: 'Delivered' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={String(tab.id)}
                        type="button"
                        onClick={() => setFilterStep(tab.id)}
                        className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                          filterStep === tab.id
                            ? 'bg-[#9E3E1F] text-white'
                            : 'text-[#4F443C] hover:bg-white/60 hover:text-[#261E19]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-[250px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#857A70]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search order ID, name, city..."
                      className="w-full rounded-lg border border-[#E3DBD0] bg-white py-2 pl-9 pr-3 text-[13px] focus:border-[#9E3E1F] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {loadingOrders ? (
                    <div className="rounded-xl border border-[#E7DDD0] bg-white p-10 text-center text-[13.5px] text-[#6D6258]">
                      Loading live orders from database...
                    </div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="rounded-xl border border-[#E7DDD0] bg-white p-10 text-center">
                      <Package className="mx-auto h-7 w-7 text-[#9E3E1F]" />
                      <p className="mt-3 font-serif text-[19px] font-medium text-[#261E19]">
                        No orders found yet
                      </p>
                      <p className="mt-1 text-[13.5px] text-[#6D6258]">
                        Every new order placed on your storefront will appear here in
                        real time automatically.
                      </p>
                    </div>
                  ) : (
                    filteredOrders.map((order) => (
                      <AdminOrderRow
                        key={order.orderId}
                        order={order}
                        products={effectiveProducts}
                        saleSettings={saleSettings}
                        socialAutomation={socialAutomation}
                      />
                    ))
                  )}
                </div>
              </>
            ) : activeTab === 'catalog' ? (
              <div className="mt-5 space-y-6">
                {/* Store-wide Launch Sale Control */}
                <section className="rounded-xl border border-[#E7DDD0] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4">
                    <div>
                      <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
                        Store-Wide Launch Sale
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[#6D6258]">
                        Changes apply instantly to every visitor on your storefront.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDraftSaleActive((prev) => !prev)}
                      className={`rounded-lg border px-3.5 py-2 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                        draftSaleActive
                          ? 'border-[#C8DEC6] bg-[#EFF6EE] text-[#2F5330] hover:bg-[#E2EFE0]'
                          : 'border-[#E3DBD0] bg-[#FAF8F4] text-[#5B5047] hover:bg-[#F3ECE2]'
                      }`}
                    >
                      {draftSaleActive ? 'Sale Active (On)' : 'Sale Paused (Off)'}
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="admin-sale-discount"
                        className="block text-[12px] font-medium text-[#5B5047]"
                      >
                        Discount Percentage (0–90%)
                      </label>
                      <input
                        id="admin-sale-discount"
                        type="number"
                        min={0}
                        max={90}
                        value={draftDiscount}
                        onChange={(e) => setDraftDiscount(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 text-[13.5px] tabular-nums focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-sale-code"
                        className="block text-[12px] font-medium text-[#5B5047]"
                      >
                        Promo Code Label
                      </label>
                      <input
                        id="admin-sale-code"
                        type="text"
                        maxLength={32}
                        value={draftPromoCode}
                        onChange={(e) => setDraftPromoCode(e.target.value)}
                        placeholder="LAUNCH50"
                        className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 font-mono text-[13.5px] uppercase focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-sale-end"
                        className="block text-[12px] font-medium text-[#5B5047]"
                      >
                        Sale End Date
                      </label>
                      <input
                        id="admin-sale-end"
                        type="date"
                        value={draftEndDate}
                        onChange={(e) => setDraftEndDate(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {saleError && (
                    <p className="mt-3 text-[12px] font-medium text-[#9E3E1F]">
                      {saleError}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={savingSale}
                      onClick={handleSaveSaleSettings}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E3E1F] px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#843218] disabled:opacity-60 cursor-pointer"
                    >
                      {saleSavedNotice ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Sale Settings Saved Live</span>
                        </>
                      ) : savingSale ? (
                        <span>Saving...</span>
                      ) : (
                        <span>Save Sale Settings</span>
                      )}
                    </button>
                  </div>
                </section>

                {/* Individual Products Price & Stock Editor */}
                <div className="space-y-3">
                  <div>
                    <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
                      Product Prices &amp; Stock ({PRODUCTS.length} items)
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[#6D6258]">
                      Edit regular PKR prices (discounts apply automatically when sale
                      is on) or mark any pouch Out of Stock.
                    </p>
                  </div>

                  {PRODUCTS.map((product) => (
                    <AdminProductRow
                      key={product.id}
                      product={product}
                      override={productOverrides[product.id]}
                      saleSettings={saleSettings}
                      onSaved={handleProductOverrideSaved}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <AdminMetaSocialTab
                products={effectiveProducts}
                saleSettings={saleSettings}
                socialAutomation={socialAutomation}
                onSocialAutomationChange={setSocialAutomation}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
