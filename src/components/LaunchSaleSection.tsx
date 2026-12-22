import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Plus } from 'lucide-react';
import { formatMoney } from '../data/catalog';
import {
  DEFAULT_STORE_SETTINGS,
  FEATURED_SALE_PRODUCT_IDS,
  computeSalePricePkr,
} from '../config/sale';
import type {
  CurrencyCode,
  Product,
  ProductVariant,
  StoreSettings,
} from '../types';

interface LaunchSaleSectionProps {
  products: Product[];
  saleSettings?: StoreSettings;
  currency: CurrencyCode;
  onAddToBag: (product: Product, variant: ProductVariant) => void;
  onViewDetails: (product: Product, variantIndex: number) => void;
  onShopAll: () => void;
}

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getCountdown(endIso: string): Countdown {
  const endMs = new Date(endIso).getTime();
  const safeEndMs = Number.isNaN(endMs) ? Date.now() : endMs;
  const diff = Math.max(0, safeEndMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function LaunchSaleSection({
  products,
  saleSettings = DEFAULT_STORE_SETTINGS,
  currency,
  onAddToBag,
  onViewDetails,
  onShopAll,
}: LaunchSaleSectionProps) {
  const [countdown, setCountdown] = useState<Countdown>(() =>
    getCountdown(saleSettings.saleEndIso)
  );
  const [copied, setCopied] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    setCountdown(getCountdown(saleSettings.saleEndIso));
    const timer = window.setInterval(() => {
      setCountdown(getCountdown(saleSettings.saleEndIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [saleSettings.saleEndIso]);

  if (!saleSettings.saleActive || saleSettings.discountPercent <= 0) return null;

  const featuredProducts = FEATURED_SALE_PRODUCT_IDS.map((id) =>
    products.find((p) => p.id === id)
  ).filter((p): p is Product => Boolean(p));

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(saleSettings.promoCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleQuickAdd = (product: Product) => {
    if (product.inStock === false) return;
    const variant = product.variants[0];
    onAddToBag(product, variant);
    setAddedId(product.id);
    window.setTimeout(
      () => setAddedId((cur) => (cur === product.id ? null : cur)),
      1100
    );
  };

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="launch-sale"
      aria-label={`Grand Launch ${saleSettings.discountPercent}% Off Sale`}
      className="w-full bg-[#FAF8F4] py-10 md:py-14"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#3B2E26] bg-[#261E19] text-[#F5EFE6] shadow-[0_22px_50px_-28px_rgba(24,18,14,0.5)]">
          {/* Top promo banner row */}
          <div className="flex flex-col gap-8 border-b border-white/10 p-6 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-[580px]">
              <p className="font-script text-[22px] leading-snug text-[#E4B97B]">
                Grand Launch Celebration
              </p>
              <h2 className="mt-1 font-serif text-[clamp(1.85rem,3.4vw,2.65rem)] font-medium leading-[1.1] text-white [text-wrap:balance]">
                {saleSettings.discountPercent}% off everything for our 1st month.
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-[#D8CEC2]">
                To celebrate the launch of Anshaal Naturals, every spice pouch,
                Himalayan pink salt pack, bath salt, and gift box is automatically{' '}
                {saleSettings.discountPercent}% off during our special launch offer.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E4B97B]/45 bg-white/5 px-4 py-2.5 text-[13px] font-medium text-[#F5EFE6] transition-colors hover:border-[#E4B97B] hover:bg-white/10 cursor-pointer"
                >
                  <span className="text-[#C9BEB1]">Code:</span>
                  <span className="font-mono font-semibold tracking-wider text-[#E4B97B]">
                    {saleSettings.promoCode}
                  </span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#8DD18E]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#C9BEB1]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onShopAll}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
                >
                  <span>Shop All {saleSettings.discountPercent}% Off</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Live countdown timer */}
            <div className="shrink-0 lg:text-right">
              <p className="text-[12px] font-medium tracking-[0.06em] text-[#C9BEB1]">
                Launch offer ends in
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2.5 sm:gap-3">
                {[
                  { label: 'Days', value: pad(countdown.days) },
                  { label: 'Hours', value: pad(countdown.hours) },
                  { label: 'Mins', value: pad(countdown.minutes) },
                  { label: 'Secs', value: pad(countdown.seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="min-w-[64px] rounded-xl border border-white/12 bg-[#1A1410]/80 px-3 py-3 text-center"
                  >
                    <p className="font-serif text-[26px] font-semibold leading-none tabular-nums text-white sm:text-[30px]">
                      {unit.value}
                    </p>
                    <p className="mt-1.5 text-[11px] text-[#BCAE9F]">{unit.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3 Featured Launch Deals */}
          <div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
            {featuredProducts.map((product) => {
              const variant = product.variants[0];
              const salePrice = computeSalePricePkr(variant.pricePkr, saleSettings);
              const isAdded = addedId === product.id;
              const outOfStock = product.inStock === false;

              return (
                <div
                  key={product.id}
                  className="flex items-center gap-4 p-5 transition-colors hover:bg-white/[0.03] sm:p-6"
                >
                  <button
                    type="button"
                    onClick={() => onViewDetails(product, 0)}
                    className="h-24 w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#1A1614] cursor-pointer"
                    aria-label={`View ${product.name}`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-300 hover:scale-105 ${
                        outOfStock ? 'opacity-60 grayscale-[35%]' : ''
                      }`}
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-medium text-[#E4B97B]">
                      {outOfStock
                        ? 'Out of Stock'
                        : `Save ${saleSettings.discountPercent}% · ${variant.label}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => onViewDetails(product, 0)}
                      className="mt-0.5 block w-full truncate text-left font-serif text-[16px] font-medium text-white transition-colors hover:text-[#E4B97B] cursor-pointer"
                    >
                      {product.name}
                    </button>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[15px] font-semibold tabular-nums text-white">
                          {formatMoney(salePrice, currency)}
                        </span>
                        <span className="text-[12px] tabular-nums text-[#A5988B] line-through">
                          {formatMoney(variant.pricePkr, currency)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleQuickAdd(product)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px] font-semibold text-white transition-colors ${
                          outOfStock
                            ? 'cursor-not-allowed bg-white/15 text-[#C9BEB1]'
                            : isAdded
                            ? 'cursor-pointer bg-[#3C623D]'
                            : 'cursor-pointer bg-[#9E3E1F] hover:bg-[#843218]'
                        }`}
                      >
                        {outOfStock ? (
                          <span>Sold Out</span>
                        ) : isAdded ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
