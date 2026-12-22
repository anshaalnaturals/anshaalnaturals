import { useEffect } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { SHIPPING_REGIONS, WHATSAPP_NUMBER, formatMoney } from '../data/catalog';
import { DEFAULT_STORE_SETTINGS } from '../config/sale';
import type { CartItem, CurrencyCode, StoreSettings } from '../types';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  saleSettings?: StoreSettings;
  currency: CurrencyCode;
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantLabel: string, delta: number) => void;
  onRemoveItem: (productId: string, variantLabel: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  saleSettings = DEFAULT_STORE_SETTINGS,
  currency,
  selectedRegionId,
  onSelectRegion,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const region =
    SHIPPING_REGIONS.find((r) => r.id === selectedRegionId) ?? SHIPPING_REGIONS[0];
  const subtotalPkr = items.reduce(
    (sum, item) => sum + item.unitPricePkr * item.quantity,
    0
  );
  const freeThreshold = region.freeThresholdPkr ?? 0;
  const qualifiesFree = freeThreshold > 0 && subtotalPkr >= freeThreshold;
  const shippingPkr = items.length === 0 ? 0 : qualifiesFree ? 0 : region.ratePkr;
  const totalPkr = subtotalPkr + shippingPkr;
  const remainingForFree = Math.max(0, freeThreshold - subtotalPkr);
  const progressPct =
    freeThreshold > 0 ? Math.min(100, (subtotalPkr / freeThreshold) * 100) : 0;

  const whatsappText = encodeURIComponent(
    `Assalam-o-Alaikum, I would like to order from Anshaal Naturals:\n${items
      .map(
        (i) =>
          `• ${i.name} (${i.variantLabel}) x${i.quantity} — ${formatMoney(
            i.unitPricePkr * i.quantity,
            currency
          )}`
      )
      .join('\n')}\nShipping (${region.tabLabel}): ${
      shippingPkr === 0 ? 'Free' : formatMoney(shippingPkr, currency)
    }\nTotal: ${formatMoney(totalPkr, currency)}`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18120E]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[440px] flex-col bg-[#FAF8F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E7E0D6] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4.5 w-4.5 text-[#9E3E1F]" />
            <h2 className="font-serif text-[20px] font-medium text-[#261E19]">
              Your Bag ({items.reduce((sum, i) => sum + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#564B43] transition-colors hover:bg-[#F3ECE2] hover:text-[#261E19] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {items.length > 0 && freeThreshold > 0 && (
          <div className="border-b border-[#E7E0D6] bg-[#F3ECE2] px-6 py-3">
            <p className="text-[12.5px] font-medium text-[#261E19]">
              {qualifiesFree
                ? `You unlocked free ${region.tabLabel} delivery.`
                : `Add ${formatMoney(
                    remainingForFree,
                    currency
                  )} more for free ${region.tabLabel} delivery.`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DFD5C7]">
              <div
                className="h-full rounded-full bg-[#9E3E1F] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3ECE2] text-[#9E3E1F]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-[20px] font-medium text-[#261E19]">
                Your bag is empty
              </h3>
              <p className="mt-1.5 max-w-[260px] text-[13.5px] text-[#6D6258]">
                Explore our freshly milled turmeric, Khewra pink salt, and family spice
                boxes.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}::${item.variantLabel}`}
                  className="flex gap-4 rounded-xl border border-[#E7E0D6] bg-white p-3.5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-24 w-[72px] shrink-0 rounded-lg bg-[#1A1614] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-serif text-[15.5px] font-medium text-[#261E19]">
                          {item.name}
                        </h3>
                        <p className="text-[12px] text-[#7A6F65]">{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variantLabel)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded p-1 text-[#8D8176] transition-colors hover:bg-[#FAF6F0] hover:text-[#9E3E1F] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2.5">
                      <div className="inline-flex items-center rounded-md border border-[#E3DBD0]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variantLabel, -1)
                          }
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center text-[#261E19] hover:bg-[#FAF6F0] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-[12.5px] font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variantLabel, 1)
                          }
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center text-[#261E19] hover:bg-[#FAF6F0] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <p className="text-[14px] font-semibold tabular-nums text-[#261E19]">
                        {formatMoney(item.unitPricePkr * item.quantity, currency)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E7E0D6] bg-white px-6 py-5">
            <div className="mb-3.5 flex items-center justify-between gap-3">
              <label
                htmlFor="bag-region-select"
                className="text-[12.5px] font-medium text-[#665B52]"
              >
                Shipping Region
              </label>
              <select
                id="bag-region-select"
                value={selectedRegionId}
                onChange={(e) => onSelectRegion(e.target.value)}
                className="rounded-md border border-[#E3DBD0] bg-[#FAF8F4] px-2.5 py-1.5 text-[12.5px] font-medium text-[#261E19] focus:outline-none focus:ring-2 focus:ring-[#9E3E1F]/30"
              >
                {SHIPPING_REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.tabLabel} ({r.transitTime})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 border-t border-[#F0E9DF] pt-3 text-[13.5px]">
              {saleSettings.saleActive && saleSettings.discountPercent > 0 && (
                <div className="flex justify-between text-[#9E3E1F]">
                  <span>Launch Sale ({saleSettings.promoCode})</span>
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
                <span>Shipping ({region.courier})</span>
                <span className="tabular-nums font-medium text-[#261E19]">
                  {shippingPkr === 0 ? 'Free' : formatMoney(shippingPkr, currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#F0E9DF] pt-2.5 text-[15.5px] font-semibold text-[#261E19]">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(totalPkr, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-4 w-full rounded-lg bg-[#9E3E1F] py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
            >
              Proceed to Checkout
            </button>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E3DBD0] py-2.5 text-[13px] font-medium text-[#261E19] transition-colors hover:bg-[#FAF6F0]"
            >
              <MessageCircle className="h-4 w-4 text-[#3C623D]" />
              <span>Order this Bag on WhatsApp</span>
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
