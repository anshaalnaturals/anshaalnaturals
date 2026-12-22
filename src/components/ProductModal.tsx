import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { formatMoney } from '../data/catalog';
import { DEFAULT_STORE_SETTINGS, computeSalePricePkr } from '../config/sale';
import type {
  CurrencyCode,
  Product,
  ProductVariant,
  StoreSettings,
} from '../types';

interface ProductModalProps {
  product: Product | null;
  initialVariantIndex: number;
  saleSettings?: StoreSettings;
  currency: CurrencyCode;
  onClose: () => void;
  onAddToBag: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export function ProductModal({
  product,
  initialVariantIndex,
  saleSettings = DEFAULT_STORE_SETTINGS,
  currency,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [selectedIdx, setSelectedIdx] = useState(initialVariantIndex);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedIdx(initialVariantIndex);
    setQuantity(1);
  }, [product, initialVariantIndex]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const variant = product.variants[selectedIdx] ?? product.variants[0];
  const outOfStock = product.inStock === false;
  const saleActive = saleSettings.saleActive && saleSettings.discountPercent > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-[860px] grid-cols-1 overflow-y-auto rounded-2xl border border-[#E7E0D6] bg-white shadow-2xl md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3.5 top-3.5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#261E19] shadow-sm transition-colors hover:bg-[#F3ECE2] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-[3/4] bg-[#1A1614] md:col-span-5 md:aspect-auto">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col p-6 sm:p-8 md:col-span-7">
          <p className="text-[12.5px] font-medium text-[#7A6F65]">
            {product.category}
            {product.tag ? ` · ${product.tag}` : ''}
          </p>

          <h2 className="mt-1.5 font-serif text-[26px] font-medium leading-tight text-[#261E19]">
            {product.name}
          </h2>

          <p className="mt-1 text-[13px] text-[#7A6F65]">Origin: {product.origin}</p>

          <p className="mt-4 text-[14.5px] leading-[1.65] text-[#4E433B]">
            {product.fullDescription}
          </p>

          <ul className="mt-4 space-y-1.5 border-t border-[#F0E9DF] pt-4 text-[13px] text-[#4E433B]">
            {product.purityNotes.map((note) => (
              <li key={note} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E3E1F]" />
                <span>{note}</span>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-[12.5px] text-[#7A6F65]">{product.grindNote}</p>

          {/* Variant selector */}
          <div className="mt-5">
            <p className="text-[12px] font-semibold text-[#261E19]">Select Pouch Size</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((v, idx) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    idx === selectedIdx
                      ? 'bg-[#261E19] text-white'
                      : 'border border-[#E3DBD0] bg-white text-[#4A3F37] hover:bg-[#FAF6F0]'
                  }`}
                >
                  {v.label} ·{' '}
                  {formatMoney(computeSalePricePkr(v.pricePkr, saleSettings), currency)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-[#EFE8DE] pt-6">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-lg border border-[#E3DBD0]">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center text-[#261E19] transition-colors hover:bg-[#FAF6F0] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-[14px] font-semibold tabular-nums text-[#261E19]">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center text-[#261E19] transition-colors hover:bg-[#FAF6F0] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-baseline gap-2">
                <p className="text-[18px] font-semibold tabular-nums text-[#261E19]">
                  {formatMoney(
                    computeSalePricePkr(variant.pricePkr, saleSettings) * quantity,
                    currency
                  )}
                </p>
                {saleActive && (
                  <p className="text-[13px] tabular-nums text-[#8A7F75] line-through">
                    {formatMoney(variant.pricePkr * quantity, currency)}
                  </p>
                )}
              </div>
              {outOfStock ? (
                <p className="w-full text-[11.5px] font-medium text-[#7A3F1A]">
                  Currently out of stock
                </p>
              ) : saleActive ? (
                <p className="w-full text-[11.5px] font-medium text-[#9E3E1F]">
                  {saleSettings.discountPercent}% Launch Off applied
                </p>
              ) : null}
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                if (outOfStock) return;
                onAddToBag(product, variant, quantity);
                onClose();
              }}
              className={`rounded-lg px-6 py-3 text-[14px] font-semibold transition-colors ${
                outOfStock
                  ? 'cursor-not-allowed bg-[#D6CCC0] text-[#5B5047]'
                  : 'cursor-pointer bg-[#9E3E1F] text-white hover:bg-[#843218]'
              }`}
            >
              {outOfStock ? 'Out of Stock' : 'Add to Bag'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
