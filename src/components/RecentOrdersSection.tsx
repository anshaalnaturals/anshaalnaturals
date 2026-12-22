import { useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Package,
  Truck,
  User,
} from 'lucide-react';
import { formatMoney } from '../data/catalog';
import type { CurrencyCode, PlacedOrder } from '../types';
import type { CustomerAccount } from './AccountModal';

interface RecentOrdersSectionProps {
  orders: PlacedOrder[];
  currency: CurrencyCode;
  account: CustomerAccount | null;
  onOpenAccount: () => void;
}

const STATUS_META = [
  { label: 'Order Confirmed', icon: Clock3, textClass: 'text-[#845719]' },
  { label: 'Packed & Sealed', icon: Package, textClass: 'text-[#7A4A1D]' },
  { label: 'In Transit', icon: Truck, textClass: 'text-[#9E3E1F]' },
  { label: 'Delivered', icon: CheckCircle2, textClass: 'text-[#2F5E34]' },
] as const;

function formatPrivacyName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Customer';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

export function RecentOrdersSection({
  orders,
  currency,
  account,
  onOpenAccount,
}: RecentOrdersSectionProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'mine'>('all');

  const normalizedEmail = account?.email.trim().toLowerCase() ?? '';
  const myOrders = normalizedEmail
    ? orders.filter((o) => o.email.trim().toLowerCase() === normalizedEmail)
    : [];

  const activeFilter = account && myOrders.length > 0 ? filterMode : 'all';
  const visibleOrders = (activeFilter === 'mine' ? myOrders : orders).slice(0, 6);

  if (orders.length === 0) return null;

  return (
    <section
      id="recent-orders"
      aria-label="Recent Orders"
      className="border-t border-[#EAE1D5] bg-[#F3ECE2] py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col gap-5 border-b border-[#DFD5C7] pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[12.5px] font-semibold text-[#9E3E1F]">
              {activeFilter === 'mine' ? 'Your Order History' : 'Fresh Dispatches'}
            </p>
            <h2 className="mt-1.5 font-serif text-[clamp(1.85rem,3vw,2.45rem)] font-medium leading-[1.15] text-[#261E19]">
              Recent Orders
            </h2>
            <p className="mt-2 max-w-[56ch] text-[14px] leading-relaxed text-[#5B5047]">
              A live snapshot of recent parcels prepared in our kitchen. Customer emails
              and street addresses are always kept private.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {account && myOrders.length > 0 && (
              <div className="flex items-center gap-1 rounded-lg bg-[#E8DFD2] p-1">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    activeFilter === 'all'
                      ? 'bg-white text-[#261E19] shadow-sm'
                      : 'text-[#564B43] hover:text-[#261E19]'
                  }`}
                >
                  All Recent ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('mine')}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    activeFilter === 'mine'
                      ? 'bg-white text-[#261E19] shadow-sm'
                      : 'text-[#564B43] hover:text-[#261E19]'
                  }`}
                >
                  My Orders ({myOrders.length})
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenAccount}
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
            >
              <User className="h-4 w-4" />
              <span>{account ? 'View My Orders' : 'Login for My Orders'}</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleOrders.map((order) => {
            const isMine =
              Boolean(normalizedEmail) &&
              order.email.trim().toLowerCase() === normalizedEmail;
            const status = STATUS_META[order.statusStep] ?? STATUS_META[0];
            const StatusIcon = status.icon;
            const dateText = new Date(order.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const displayName = isMine
              ? order.customerName
              : formatPrivacyName(order.customerName);
            const shownItems = order.items.slice(0, 2);
            const extraCount = order.items.length - shownItems.length;

            return (
              <article
                key={order.orderId}
                className="flex flex-col justify-between rounded-2xl border border-[#E7DDD0] bg-white p-5 shadow-[0_10px_28px_-22px_rgba(38,30,25,0.16)] transition-colors duration-200 hover:border-[#9E3E1F]/45"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 border-b border-[#F0E9DF] pb-3.5">
                    <div className="min-w-0">
                      <p className="font-mono text-[14px] font-semibold text-[#261E19]">
                        {order.orderId}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#7A6F65]">
                        {dateText}
                        {isMine && (
                          <>
                            <span aria-hidden="true" className="mx-1.5 text-[#C4B7A8]">
                              ·
                            </span>
                            <span className="font-medium text-[#9E3E1F]">Your order</span>
                          </>
                        )}
                      </p>
                    </div>
                    <p className="shrink-0 text-[15px] font-semibold tabular-nums text-[#261E19]">
                      {formatMoney(order.totalPkr, currency)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                    <span className="truncate text-[#4E433B]">
                      {displayName}
                      <span aria-hidden="true" className="mx-1.5 text-[#C4B7A8]">
                        ·
                      </span>
                      <span className="text-[#6B6057]">{order.city}</span>
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 font-medium ${status.textClass}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{status.label}</span>
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {shownItems.map((item) => (
                      <li
                        key={`${order.orderId}-${item.productId}-${item.variantLabel}`}
                        className="flex items-center gap-3"
                      >
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#F3ECE2]">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-[#261E19]">
                            {item.name}
                          </p>
                          <p className="truncate text-[11.5px] text-[#7A6F65]">
                            {item.variantLabel}
                            <span aria-hidden="true" className="mx-1">
                              ×
                            </span>
                            <span className="tabular-nums">{item.quantity}</span>
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {extraCount > 0 && (
                    <p className="mt-2.5 text-[12px] text-[#7A6F65]">
                      +{extraCount} more item{extraCount === 1 ? '' : 's'}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F0E9DF] pt-3.5 text-[12px] text-[#7A6F65]">
                  <span className="truncate">{order.courier}</span>
                  <span className="shrink-0">{order.regionName}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
