import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { formatMoney } from '../data/catalog';
import { DEFAULT_STORE_SETTINGS, computeSalePricePkr } from '../config/sale';
import type {
  CurrencyCode,
  Product,
  ProductVariant,
  StoreSettings,
} from '../types';

interface ProductCardProps {
  product: Product;
  saleSettings?: StoreSettings;
  currency: CurrencyCode;
  onAddToBag: (product: Product, variant: ProductVariant) => void;
  onViewDetails: (product: Product, selectedVariantIndex: number) => void;
}

export function ProductCard({
  product,
  saleSettings = DEFAULT_STORE_SETTINGS,
  currency,
  onAddToBag,
  onViewDetails,
}: ProductCardProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant = product.variants[selectedIdx] ?? product.variants[0];
  const outOfStock = product.inStock === false;
  const saleActive = saleSettings.saleActive && saleSettings.discountPercent > 0;

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToBag(product, selectedVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E7E0D6] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D5C9B9] hover:shadow-[0_14px_34px_-18px_rgba(38,30,25,0.22)]">
      <button
        type="button"
        onClick={() => onViewDetails(product, selectedIdx)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE7E2] text-left cursor-pointer"
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
            outOfStock ? 'opacity-65 grayscale-[30%]' : ''
          }`}
        />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[12px] font-medium text-[#6D6258]">
          <span>{product.category}</span>
          {product.tag && (
            <>
              <span aria-hidden="true" className="mx-1.5 text-[#B4A799]">
                ·
              </span>
              <span>{product.tag}</span>
            </>
          )}
          {outOfStock ? (
            <>
              <span aria-hidden="true" className="mx-1.5 text-[#B4A799]">
                ·
              </span>
              <span className="font-semibold text-[#7A3F1A]">Out of Stock</span>
            </>
          ) : saleActive ? (
            <>
              <span aria-hidden="true" className="mx-1.5 text-[#B4A799]">
                ·
              </span>
              <span className="font-semibold text-[#9E3E1F]">
                {saleSettings.discountPercent}% Off
              </span>
            </>
          ) : null}
        </p>

        <button
          type="button"
          onClick={() => onViewDetails(product, selectedIdx)}
          className="mt-1.5 text-left font-serif text-[20px] font-medium leading-snug text-[#261E19] transition-colors hover:text-[#9E3E1F] cursor-pointer"
        >
          {product.name}
        </button>

        <p className="mt-2 line-clamp-2 text-[13.5px] leading-[1.55] text-[#5B5047]">
          {product.shortDescription}
        </p>

        {/* Interactive variant selectors */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {product.variants.map((variant, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={variant.label}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#261E19] text-white'
                    : 'border border-[#E3DBD0] bg-white text-[#4A3F37] hover:border-[#C7B9A7] hover:bg-[#FAF6F0]'
                }`}
              >
                {variant.label}
              </button>
            );
          })}
        </div>

        {/* Bottom baseline price + Add to Bag */}
        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-3 border-t border-[#EFE8DE] pt-3.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2">
                <p className="text-[16px] font-semibold tabular-nums text-[#261E19]">
                  {formatMoney(
                    computeSalePricePkr(selectedVariant.pricePkr, saleSettings),
                    currency
                  )}
                </p>
                {saleActive && (
                  <p className="text-[12px] tabular-nums text-[#8B7F74] line-through">
                    {formatMoney(selectedVariant.pricePkr, currency)}
                  </p>
                )}
              </div>
              <p className="mt-0.5 truncate text-[11.5px] text-[#7A6F65]">
                {product.origin}
              </p>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-[13px] font-semibold text-white transition-colors ${
                outOfStock
                  ? 'cursor-not-allowed bg-[#D6CCC0] text-[#5B5047]'
                  : justAdded
                  ? 'cursor-pointer bg-[#3C623D] hover:bg-[#315132]'
                  : 'cursor-pointer bg-[#9E3E1F] hover:bg-[#843218]'
              }`}
            >
              {outOfStock ? (
                <span>Out of Stock</span>
              ) : justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
