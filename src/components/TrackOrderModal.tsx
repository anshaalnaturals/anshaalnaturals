import { useEffect, useState, type FormEvent } from 'react';
import { Check, Package, Search, X } from 'lucide-react';
import { formatMoney } from '../data/catalog';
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

export function TrackOrderModal({
  open,
  orders,
  initialOrderId = '',
  onClose,
}: TrackOrderModalProps) {
  const [query, setQuery] = useState(initialOrderId);
  const [found, setFound] = useState<PlacedOrder | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuery(initialOrderId);
    if (initialOrderId) {
      const match = orders.find(
        (o) => o.orderId.toLowerCase() === initialOrderId.trim().toLowerCase()
      );
      setFound(match ?? null);
      setSearched(true);
    } else {
      setFound(null);
      setSearched(false);
    }
  }, [open, initialOrderId, orders]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const lookup = (id: string) => {
    const cleaned = id.trim().toLowerCase();
    const match = orders.find(
      (o) =>
        o.orderId.toLowerCase() === cleaned || o.trackingCode.toLowerCase() === cleaned
    );
    setFound(match ?? null);
    setSearched(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    lookup(query);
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

        <p className="text-[12.5px] font-semibold text-[#9E3E1F]">Order Lookup</p>
        <h2 className="mt-1 font-serif text-[26px] font-medium text-[#261E19]">
          Track Your Harvest Parcel
        </h2>
        <p className="mt-1.5 text-[13.5px] text-[#5B5047]">
          Enter your Anshaal Naturals Order ID or TCS / DHL tracking number.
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
            className="shrink-0 rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
          >
            Track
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
                  lookup(o.orderId);
                }}
                className="font-mono font-medium text-[#9E3E1F] underline-offset-2 hover:underline cursor-pointer"
              >
                {o.orderId}
              </button>
            ))}
          </div>
        )}

        {searched && !found && (
          <div className="mt-6 rounded-xl border border-[#E7E0D6] bg-white p-5 text-center text-[13.5px] text-[#5B5047]">
            No order found matching <strong className="text-[#261E19]">{query}</strong>.
            Double-check your Order ID and try again.
          </div>
        )}

        {found && (
          <div className="mt-6 rounded-xl border border-[#E7E0D6] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F0E9DF] pb-4">
              <div>
                <p className="font-mono text-[15px] font-semibold text-[#261E19]">
                  {found.orderId}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#6D6258]">
                  {found.customerName} · {found.city}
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
                {found.items.reduce((s, i) => s + i.quantity, 0)} item(s)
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
