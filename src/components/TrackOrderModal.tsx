import { useEffect, useState, type FormEvent } from 'react';
import { Check, Package, Search, X } from 'lucide-react';
import { formatMoney } from '../data/catalog';
import {
  fetchPublicTrackingById,
  formatPrivacyDisplayName,
  type PublicOrderTracking,
} from '../lib/firebase';
import type { PlacedOrder } from '../types';

interface TrackOrderModalProps {
  open: boolean;
  orders: PlacedOrder[];
  initialOrderId?: string;
  onClose: () => void;
}

const STEPS = [
  'Order Confirmed',
  'Freshly Packed & Sealed',
  'Dispatched with Courier',
  'Delivered',
];

function fromLocalOrder(order: PlacedOrder): PublicOrderTracking {
  return {
    orderId: order.orderId,
    displayName: formatPrivacyDisplayName(order.customerName),
    city: order.city,
    regionName: order.regionName,
    statusStep: order.statusStep,
    courier: order.courier,
    trackingCode: order.trackingCode,
    itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
    totalPkr: order.totalPkr,
    currency: order.currency,
    itemSummaries: order.items.slice(0, 10).map((i) => ({
      name: i.name,
      variantLabel: i.variantLabel,
      quantity: i.quantity,
      image: i.image,
    })),
    createdAt: order.createdAt,
    updatedAt: order.createdAt,
  };
}

export function TrackOrderModal({
  open,
  orders,
  initialOrderId = '',
  onClose,
}: TrackOrderModalProps) {
  const [query, setQuery] = useState(initialOrderId);
  const [found, setFound] = useState<PublicOrderTracking | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const lookup = async (id: string) => {
    const cleaned = id.trim();
    if (!cleaned) return;
    setLoading(true);
    setSearched(true);

    // 1. Check live Firestore tracking first (works from any device)
    try {
      const cloudRecord = await fetchPublicTrackingById(cleaned);
      if (cloudRecord) {
        setFound(cloudRecord);
        setLoading(false);
        return;
      }
    } catch {
      // Fall back to local orders gracefully if offline or permission error
    }

    // 2. Fallback to local/sample orders by Order ID or tracking code
    const lower = cleaned.toLowerCase();
    const localMatch = orders.find(
      (o) =>
        o.orderId.toLowerCase() === lower || o.trackingCode.toLowerCase() === lower
    );
    setFound(localMatch ? fromLocalOrder(localMatch) : null);
    setLoading(false);
  };

  useEffect(() => {
    if (!open) return;
    setQuery(initialOrderId);
    if (initialOrderId) {
      void lookup(initialOrderId);
    } else {
      setFound(null);
      setSearched(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialOrderId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void lookup(query);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Track Order"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-[#E7E0D6] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close order tracking"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#564B43] transition-colors hover:bg-[#F3ECE2] hover:text-[#261E19] cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <p className="text-[12.5px] font-semibold text-[#9E3E1F]">Live Order Lookup</p>
        <h2 className="mt-1 font-serif text-[26px] font-medium text-[#261E19]">
          Track Your Harvest Parcel
        </h2>
        <p className="mt-1.5 text-[13.5px] text-[#5B5047]">
          Enter your Anshaal Naturals Order ID to see live packing, courier, and
          delivery updates from any device.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7F75]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. AN-2026-1042"
              className="w-full rounded-lg border border-[#DFD6CA] bg-white py-2.5 pl-10 pr-3.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="shrink-0 rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>

        {/* Quick-select recent/sample IDs */}
        {orders.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-[#6D6258]">
            <span>Recent:</span>
            {orders.slice(0, 3).map((o) => (
              <button
                key={o.orderId}
                type="button"
                onClick={() => {
                  setQuery(o.orderId);
                  void lookup(o.orderId);
                }}
                className="font-mono font-medium text-[#9E3E1F] underline-offset-2 hover:underline cursor-pointer"
              >
                {o.orderId}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="mt-6 rounded-xl border border-[#E7E0D6] bg-white p-5 text-center text-[13.5px] text-[#5B5047]">
            Checking live status for <strong className="text-[#261E19]">{query}</strong>...
          </div>
        )}

        {!loading && searched && !found && (
          <div className="mt-6 rounded-xl border border-[#E7E0D6] bg-white p-5 text-center text-[13.5px] text-[#5B5047]">
            No order found matching <strong className="text-[#261E19]">{query}</strong>.
            Double-check your Order ID and try again.
          </div>
        )}

        {!loading && found && (
          <div className="mt-6 rounded-xl border border-[#E7E0D6] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F0E9DF] pb-4">
              <div>
                <p className="font-mono text-[15px] font-semibold text-[#261E19]">
                  {found.orderId}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#6D6258]">
                  {found.displayName} · {found.city}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[12px] text-[#7A6F65]">{found.courier}</p>
                <p className="font-mono text-[12.5px] font-medium text-[#261E19]">
                  {found.trackingCode}
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-3.5">
              {STEPS.map((label, idx) => {
                const done = idx <= found.statusStep;
                return (
                  <li key={label} className="flex items-center gap-3 text-[13.5px]">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                        done
                          ? 'bg-[#9E3E1F] text-white'
                          : 'border border-[#DDD3C6] bg-[#FAF8F4] text-[#8A7F75]'
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                    </span>
                    <span className={done ? 'font-medium text-[#261E19]' : 'text-[#8A7F75]'}>
                      {label}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 flex items-center justify-between border-t border-[#F0E9DF] pt-4 text-[13px]">
              <span className="inline-flex items-center gap-1.5 text-[#5B5047]">
                <Package className="h-4 w-4 text-[#9E3E1F]" />
                {found.itemCount} item(s)
              </span>
              <span className="font-semibold tabular-nums text-[#261E19]">
                {formatMoney(found.totalPkr, found.currency)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
