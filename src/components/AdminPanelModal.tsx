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
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { formatMoney } from '../data/catalog';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  checkIsAdminUser,
  db,
  deleteOrderInCloud,
  googleProvider,
  handleFirestoreError,
  mapDocToPlacedOrder,
  updateOrderStatusInCloud,
} from '../lib/firebase';
import type { PlacedOrder } from '../types';

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
}

const STATUS_STEPS = [
  'Order Confirmed',
  'Freshly Packed & Sealed',
  'Dispatched with Courier',
  'Delivered',
] as const;

const PAYMENT_LABELS: Record<PlacedOrder['paymentMethod'], string> = {
  cod: 'Cash on Delivery (COD)',
  bank: 'Bank Transfer / IBAN',
  payfast: 'PAYFAST',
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
}

function AdminOrderRow({ order }: AdminOrderRowProps) {
  const [statusStep, setStatusStep] = useState(order.statusStep);
  const [courier, setCourier] = useState(order.courier);
  const [trackingCode, setTrackingCode] = useState(order.trackingCode);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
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
    setSaving(true);
    setSaveError('');
    setSavedNotice(false);
    try {
      await updateOrderStatusInCloud(order.orderId, {
        statusStep,
        courier,
        trackingCode,
      });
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
            {PAYMENT_LABELS[order.paymentMethod]}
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

export function AdminPanelModal({ open, onClose }: AdminPanelModalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState('');

  const [orders, setOrders] = useState<PlacedOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [filterStep, setFilterStep] = useState<'all' | 0 | 1 | 2 | 3>('all');
  const [searchQuery, setSearchQuery] = useState('');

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
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DDD0] pb-4 text-[13px] text-[#5B5047]">
              <div className="flex flex-wrap items-center gap-2">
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

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#4A3E36] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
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
                    Every new order placed on your storefront will appear here in real
                    time automatically.
                  </p>
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <AdminOrderRow key={order.orderId} order={order} />
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
