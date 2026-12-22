import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import {
  SHIPPING_REGIONS,
  WHATSAPP_NUMBER,
  formatMoney,
} from '../data/catalog';
import { DEFAULT_STORE_SETTINGS } from '../config/sale';
import {
  formatOrderItemsText,
  sendOrderEmailNotification,
} from '../config/notifications';
import { auth, createOrderInCloud } from '../lib/firebase';
import type {
  CartItem,
  CurrencyCode,
  PaymentMethod,
  PlacedOrder,
  StoreSettings,
} from '../types';
import type { CustomerAccount } from './AccountModal';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  saleSettings?: StoreSettings;
  currency: CurrencyCode;
  selectedRegionId: string;
  account: CustomerAccount | null;
  onSelectRegion: (regionId: string) => void;
  onClose: () => void;
  onPlaceOrder: (order: PlacedOrder) => void;
  onTrackOrder: (orderId: string) => void;
  onOpenAccount: () => void;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  detail: string;
  badges?: string[];
  pkOnly?: boolean;
}[] = [
  {
    id: 'cod',
    label: 'Cash on Delivery (COD)',
    detail: 'Pay in cash when your parcel arrives (Pakistan nationwide).',
    pkOnly: true,
  },
  {
    id: 'bank',
    label: 'Bank Transfer / IBAN',
    detail: 'Direct local transfer or international IBAN wire after confirmation.',
  },
  {
    id: 'payfast',
    label: 'PAYFAST (Pay via Debit/Credit/Wallet/Bank Account)',
    detail: 'Instant secure checkout with cards, mobile wallets, or direct bank account.',
    badges: ['Visa', 'Mastercard', 'UnionPay'],
  },
];

export function CheckoutModal({
  open,
  items,
  saleSettings = DEFAULT_STORE_SETTINGS,
  currency,
  selectedRegionId,
  account,
  onSelectRegion,
  onClose,
  onPlaceOrder,
  onTrackOrder,
  onOpenAccount,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmedOrder(null);
      setPhoneError('');
      setEmailError('');
      return;
    }
    if (account) {
      setFullName((prev) => prev || account.name);
      setEmail((prev) => prev || account.email);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, account, onClose]);

  useEffect(() => {
    if (selectedRegionId !== 'pakistan' && paymentMethod === 'cod') {
      setPaymentMethod('bank');
    }
  }, [selectedRegionId, paymentMethod]);

  if (!open) return null;

  const region =
    SHIPPING_REGIONS.find((r) => r.id === selectedRegionId) ?? SHIPPING_REGIONS[0];
  const subtotalPkr = items.reduce((s, i) => s + i.unitPricePkr * i.quantity, 0);
  const qualifiesFree =
    Boolean(region.freeThresholdPkr) && subtotalPkr >= (region.freeThresholdPkr ?? 0);
  const shippingPkr = qualifiesFree ? 0 : region.ratePkr;
  const totalPkr = subtotalPkr + shippingPkr;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 8) {
      setPhoneError('Please enter a valid phone / WhatsApp number (at least 8 digits).');
      return;
    }
    setPhoneError('');
    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const trackingSuffix = Math.floor(100000000 + Math.random() * 899999999);
    const newOrder: PlacedOrder = {
      orderId: `AN-2026-${orderNum}`,
      createdAt: new Date().toISOString(),
      customerName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      regionId: region.id,
      regionName: region.regionName,
      paymentMethod,
      currency,
      subtotalPkr,
      shippingPkr,
      totalPkr,
      items: [...items],
      statusStep: 0,
      courier: region.courier,
      trackingCode: `${region.id === 'pakistan' ? 'TCS' : 'DHL'}-${trackingSuffix}`,
    };
    const paymentLabel =
      PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label ?? paymentMethod;
    onPlaceOrder(newOrder);
    setConfirmedOrder(newOrder);
    setEmailError('');
    void createOrderInCloud(newOrder, auth.currentUser?.uid ?? '').catch((err) => {
      console.error('Cloud order sync error:', err);
    });
    void sendOrderEmailNotification(newOrder, paymentLabel).then((result) => {
      if (!result.ok) {
        setEmailError(result.error || 'Could not send email alert.');
      }
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-[780px] overflow-y-auto rounded-2xl border border-[#E7E0D6] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#564B43] transition-colors hover:bg-[#F3ECE2] hover:text-[#261E19] cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {confirmedOrder ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E9F2E8] text-[#3C623D]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="mt-4 text-[12.5px] font-semibold text-[#9E3E1F]">
              Order Confirmed
            </p>
            <h2 className="mt-1 font-serif text-[28px] font-medium text-[#261E19]">
              Thank you, {confirmedOrder.customerName}
            </h2>
            <p className="mx-auto mt-2 max-w-[460px] text-[14px] leading-relaxed text-[#5B5047]">
              Your pouches are queued for fresh aroma-lock packing. Save your Order ID
              below to check fulfillment updates at any time.
            </p>

            <div className="mx-auto mt-6 max-w-[480px] rounded-xl border border-[#E7E0D6] bg-white p-5 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0E9DF] pb-3">
                <div>
                  <p className="text-[11.5px] text-[#7A6F65]">Order ID</p>
                  <p className="font-mono text-[15px] font-semibold text-[#261E19]">
                    {confirmedOrder.orderId}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11.5px] text-[#7A6F65]">Total Due</p>
                  <p className="text-[15.5px] font-semibold tabular-nums text-[#261E19]">
                    {formatMoney(confirmedOrder.totalPkr, confirmedOrder.currency)}
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-[13px] text-[#5B5047]">
                <p>
                  <span className="font-medium text-[#261E19]">Destination:</span>{' '}
                  {confirmedOrder.city}, {confirmedOrder.regionName}
                </p>
                <p>
                  <span className="font-medium text-[#261E19]">Courier:</span>{' '}
                  {confirmedOrder.courier} ({confirmedOrder.trackingCode})
                </p>
                <p>
                  <span className="font-medium text-[#261E19]">Payment:</span>{' '}
                  {
                    PAYMENT_OPTIONS.find((p) => p.id === confirmedOrder.paymentMethod)
                      ?.label
                  }
                </p>
              </div>
            </div>

            {emailError && (
              <p className="mx-auto mt-4 max-w-[480px] rounded-lg border border-[#EAD5C2] bg-[#FCF3EA] px-4 py-2.5 text-[12.5px] text-[#7A3F1A]">
                Your order is saved here, but the automatic email alert could not be
                sent ({emailError}). Please click <strong>Confirm on WhatsApp</strong>{' '}
                below so we receive your order immediately.
              </p>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum, I just placed order ${confirmedOrder.orderId} on Anshaal Naturals.\nName: ${confirmedOrder.customerName}\nPhone: ${confirmedOrder.phone}\nEmail: ${confirmedOrder.email}\nAddress: ${confirmedOrder.address}, ${confirmedOrder.city}, ${confirmedOrder.regionName}\nPayment: ${
                    PAYMENT_OPTIONS.find((p) => p.id === confirmedOrder.paymentMethod)
                      ?.label ?? confirmedOrder.paymentMethod
                  }\n\nItems:\n${formatOrderItemsText(confirmedOrder)}\n\nTotal: ${formatMoney(
                    confirmedOrder.totalPkr,
                    confirmedOrder.currency
                  )}\nPlease confirm my order.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2F5330] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#254226]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Confirm on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  const id = confirmedOrder.orderId;
                  onClose();
                  onTrackOrder(id);
                }}
                className="rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                Track This Order
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAccount();
                }}
                className="rounded-lg border border-[#E3DBD0] bg-white px-5 py-2.5 text-[13.5px] font-medium text-[#261E19] transition-colors hover:bg-[#F3ECE2] cursor-pointer"
              >
                My Orders
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E3DBD0] bg-white px-5 py-2.5 text-[13.5px] font-medium text-[#261E19] transition-colors hover:bg-[#F3ECE2] cursor-pointer"
              >
                Back to Store
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p className="text-[12.5px] font-semibold text-[#9E3E1F]">
              Express Dispatch Checkout
            </p>
            <h2 className="mt-1 font-serif text-[26px] font-medium text-[#261E19]">
              Delivery &amp; Payment Details
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block text-[12.5px] font-medium text-[#261E19]"
                    >
                      Full Name
                    </label>
                    <input
                      id="co-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Sadia Kamran"
                      className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-[12.5px] font-medium text-[#261E19]"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="co-phone"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (phoneError) setPhoneError('');
                      }}
                      placeholder="+92 300 0000000"
                      className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                    />
                    {phoneError && (
                      <p className="mt-1 text-[11.5px] font-medium text-[#9E3E1F]">
                        {phoneError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="co-email"
                      className="block text-[12.5px] font-medium text-[#261E19]"
                    >
                      Email Address
                    </label>
                    <input
                      id="co-email"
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
                      htmlFor="co-region"
                      className="block text-[12.5px] font-medium text-[#261E19]"
                    >
                      Shipping Region
                    </label>
                    <select
                      id="co-region"
                      value={selectedRegionId}
                      onChange={(e) => onSelectRegion(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                    >
                      {SHIPPING_REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.regionName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-address"
                    className="block text-[12.5px] font-medium text-[#261E19]"
                  >
                    Street Address
                  </label>
                  <input
                    id="co-address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat, Street, Sector or Area"
                    className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="co-city"
                      className="block text-[12.5px] font-medium text-[#261E19]"
                    >
                      City
                    </label>
                    <input
                      id="co-city"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Lahore / London / Dubai"
                      className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-postal"
                      className="block text-[12.5px] font-medium text-[#261E19]"
                    >
                      Postal Code
                    </label>
                    <input
                      id="co-postal"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="54000"
                      className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-[12.5px] font-medium text-[#261E19]">
                    Payment Method
                  </p>
                  <div className="mt-2 space-y-2">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const disabled = Boolean(
                        opt.pkOnly && selectedRegionId !== 'pakistan'
                      );
                      const active = paymentMethod === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-start gap-3 rounded-xl border p-3 text-[13px] transition-colors ${
                            disabled
                              ? 'cursor-not-allowed border-[#EFE9DF] bg-[#F5F1EB] opacity-55'
                              : active
                              ? 'cursor-pointer border-[#9E3E1F] bg-white'
                              : 'cursor-pointer border-[#E3DBD0] bg-white hover:bg-[#FAF6F0]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={active}
                            disabled={disabled}
                            onChange={() => setPaymentMethod(opt.id)}
                            className="mt-0.5 accent-[#9E3E1F]"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-[#261E19]">
                              {opt.label}
                              {disabled ? ' (Pakistan only)' : ''}
                            </span>
                            <span className="block text-[12px] text-[#6B6057]">
                              {opt.detail}
                            </span>
                            {opt.badges && (
                              <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#4A3E36]">
                                {opt.badges.map((badge) => (
                                  <span
                                    key={badge}
                                    className="rounded border border-[#DDD3C6] bg-[#FAF6F0] px-2 py-0.5"
                                  >
                                    {badge}
                                  </span>
                                ))}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-5">
                  <h3 className="font-serif text-[18px] font-medium text-[#261E19]">
                    Order Summary
                  </h3>
                  <ul className="mt-4 max-h-[240px] space-y-3 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <li
                        key={`${item.productId}::${item.variantLabel}`}
                        className="flex justify-between gap-2 text-[13px]"
                      >
                        <span className="text-[#4A3F37]">
                          <strong className="font-medium text-[#261E19]">
                            {item.name}
                          </strong>
                          <span className="block text-[11.5px] text-[#7A6F65]">
                            {item.variantLabel} × {item.quantity}
                          </span>
                        </span>
                        <span className="shrink-0 tabular-nums font-medium text-[#261E19]">
                          {formatMoney(item.unitPricePkr * item.quantity, currency)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-1.5 border-t border-[#F0E9DF] pt-3.5 text-[13px]">
                    {saleSettings.saleActive && saleSettings.discountPercent > 0 && (
                      <div className="flex justify-between text-[#9E3E1F]">
                        <span>Launch Offer ({saleSettings.promoCode})</span>
                        <span className="font-semibold">
                          {saleSettings.discountPercent}% Off Applied
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#5B5047]">
                      <span>Subtotal</span>
                      <span className="tabular-nums font-medium text-[#261E19]">
                        {formatMoney(subtotalPkr, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5B5047]">
                      <span>Shipping ({region.tabLabel})</span>
                      <span className="tabular-nums font-medium text-[#261E19]">
                        {shippingPkr === 0 ? 'Free' : formatMoney(shippingPkr, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#F0E9DF] pt-2.5 text-[15.5px] font-semibold text-[#261E19]">
                      <span>Total</span>
                      <span className="tabular-nums">
                        {formatMoney(totalPkr, currency)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-5 w-full rounded-lg bg-[#9E3E1F] py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
                  >
                    Place Order · {formatMoney(totalPkr, currency)}
                  </button>
                  <p className="mt-2.5 text-center text-[11.5px] text-[#7A6F65]">
                    {region.courier} · {region.transitTime}
                  </p>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
