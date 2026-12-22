import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, Package, RotateCcw, User, X } from 'lucide-react';
import { formatMoney } from '../data/catalog';
import type { PlacedOrder } from '../types';

export interface CustomerAccount {
  name: string;
  email: string;
}

interface AccountModalProps {
  open: boolean;
  account: CustomerAccount | null;
  orders: PlacedOrder[];
  onClose: () => void;
  onLogin: (account: CustomerAccount) => void;
  onLogout: () => void;
  onTrackOrder: (orderId: string) => void;
  onReorder: (order: PlacedOrder) => void;
}

const STATUS_LABELS = [
  'Order Confirmed',
  'Freshly Packed & Sealed',
  'Dispatched with Courier',
  'Delivered',
];

export function AccountModal({
  open,
  account,
  orders,
  onClose,
  onLogin,
  onLogout,
  onTrackOrder,
  onReorder,
}: AccountModalProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const customerOrders = account
    ? orders.filter(
        (o) => o.email.trim().toLowerCase() === account.email.trim().toLowerCase()
      )
    : [];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) return;
    const existingMatch = orders.find(
      (o) => o.email.trim().toLowerCase() === cleanedEmail
    );
    const displayName =
      name.trim() ||
      existingMatch?.customerName ||
      cleanedEmail.split('@')[0].replace(/[._-]+/g, ' ');
    onLogin({ name: displayName, email: cleanedEmail });
    setEmail('');
    setName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={account ? 'My Account & Previous Orders' : 'Customer Login'}
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-2xl border border-[#E7E0D6] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account modal"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#564B43] transition-colors hover:bg-[#F3ECE2] hover:text-[#261E19] cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {!account ? (
          <div>
            <p className="text-[12.5px] font-semibold text-[#9E3E1F]">
              Customer Account
            </p>
            <h2 className="mt-1 font-serif text-[26px] font-medium text-[#261E19]">
              Sign in with your email
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5B5047]">
              Enter your email address to view your previous orders, reorder favorites,
              and auto-fill checkout for faster ordering.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[12.5px] font-medium text-[#261E19]"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-name"
                  className="block text-[12.5px] font-medium text-[#261E19]"
                >
                  Full Name{' '}
                  <span className="font-normal text-[#84786E]">(optional for returning buyers)</span>
                </label>
                <input
                  id="login-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ayesha Tariq"
                  className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#9E3E1F] py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                Continue to My Orders
              </button>
            </form>

            <div className="mt-5 border-t border-[#E8E0D5] pt-4 text-[12px] text-[#7A6F65]">
              <p>
                Demo check: try{' '}
                <button
                  type="button"
                  onClick={() => {
                    setEmail('bilal.s@example.com');
                    setName('Bilal Siddiqui');
                  }}
                  className="font-mono font-medium text-[#9E3E1F] hover:underline cursor-pointer"
                >
                  bilal.s@example.com
                </button>{' '}
                to preview a previous order.
              </p>
              <p className="mt-1">
                Note: Your account and order history are stored locally in this browser.
              </p>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7DDD0] pb-5 pr-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3ECE2] text-[#9E3E1F]">
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-[#9E3E1F]">Signed In</p>
                  <h2 className="truncate font-serif text-[22px] font-medium capitalize text-[#261E19]">
                    {account.name}
                  </h2>
                  <p className="truncate text-[13px] text-[#6D6258]">{account.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#4A3E36] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
                  Previous Orders
                </h3>
                <span className="text-[12.5px] tabular-nums text-[#7A6F65]">
                  {customerOrders.length} order{customerOrders.length === 1 ? '' : 's'}
                </span>
              </div>

              {customerOrders.length === 0 ? (
                <div className="mt-4 rounded-xl border border-[#E7E0D6] bg-white p-8 text-center">
                  <Package className="mx-auto h-7 w-7 text-[#9E3E1F]" />
                  <p className="mt-3 font-serif text-[18px] font-medium text-[#261E19]">
                    No previous orders yet
                  </p>
                  <p className="mt-1 text-[13px] text-[#6D6258]">
                    Any order you place using <strong>{account.email}</strong> will
                    appear here automatically.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {customerOrders.map((order) => {
                    const statusLabel =
                      STATUS_LABELS[order.statusStep] ?? STATUS_LABELS[0];
                    const dateText = new Date(order.createdAt).toLocaleDateString(
                      'en-US',
                      { month: 'short', day: 'numeric', year: 'numeric' }
                    );

                    return (
                      <div
                        key={order.orderId}
                        className="rounded-xl border border-[#E7E0D6] bg-white p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F0E9DF] pb-3">
                          <div>
                            <p className="font-mono text-[14px] font-semibold text-[#261E19]">
                              {order.orderId}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#7A6F65]">
                              {dateText} · {statusLabel}
                            </p>
                          </div>
                          <p className="text-[15px] font-semibold tabular-nums text-[#261E19]">
                            {formatMoney(order.totalPkr, order.currency)}
                          </p>
                        </div>

                        <ul className="mt-3 space-y-1.5 text-[13px] text-[#4E433B]">
                          {order.items.map((item) => (
                            <li
                              key={`${order.orderId}-${item.productId}-${item.variantLabel}`}
                              className="flex justify-between gap-2"
                            >
                              <span>
                                {item.name}{' '}
                                <span className="text-[#7A6F65]">
                                  ({item.variantLabel} × {item.quantity})
                                </span>
                              </span>
                              <span className="shrink-0 tabular-nums text-[#261E19]">
                                {formatMoney(
                                  item.unitPricePkr * item.quantity,
                                  order.currency
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E9DF] pt-3">
                          <span className="text-[12px] text-[#7A6F65]">
                            {order.courier} · {order.trackingCode}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onTrackOrder(order.orderId);
                              }}
                              className="rounded-md border border-[#E3DBD0] px-3 py-1.5 text-[12px] font-medium text-[#261E19] transition-colors hover:bg-[#FAF6F0] cursor-pointer"
                            >
                              Track
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onReorder(order);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 rounded-md bg-[#9E3E1F] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Order Again</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="mt-5 text-[11.5px] text-[#84786E]">
                Saved locally in this browser. Always check out with the same email to
                keep all orders together.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
