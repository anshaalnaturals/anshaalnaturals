import { ArrowRight } from 'lucide-react';
import { CATEGORY_SHOWCASE } from '../data/catalog';
import type { CategoryShowcaseItem } from '../types';

interface HeroProps {
  onShopAll: () => void;
  onShopPinkSalt: () => void;
  onSelectShowcase: (item: CategoryShowcaseItem) => void;
}

export function Hero({ onShopAll, onShopPinkSalt, onSelectShowcase }: HeroProps) {
  return (
    <section id="top" className="w-full">
      {/* Full-bleed dark studio hero */}
      <div className="relative overflow-hidden bg-[#181412]">
        <img
          src="/images/hero_banner.jpg"
          alt="Anshaal Naturals pure homemade spice pouches arranged on dark slate stone"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[center_42%] opacity-85"
        />
        {/* Measured scrim ensuring crisp contrast on left typography while showing pouches right */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#14100D]/95 via-[#14100D]/72 to-[#14100D]/28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#14100D]/75 via-transparent to-[#14100D]/20"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 pb-12 pt-16 sm:px-8 md:pb-14 md:pt-24 lg:pt-28">
          <div className="max-w-[540px]">
            <p className="font-script text-[26px] leading-snug text-[#E4B97B] sm:text-[31px]">
              The Essence Of Pure Living
            </p>
            <p className="mt-1.5 text-[12.5px] font-medium tracking-[0.14em] text-[#EAE2D6]/90">
              Pure <span aria-hidden="true">·</span> Natural{' '}
              <span aria-hidden="true">·</span> Authentic
            </p>

            <h1 className="mt-5 font-serif text-[clamp(2.4rem,5vw,3.9rem)] font-medium leading-[1.06] tracking-[-0.015em] text-white [text-wrap:balance]">
              Pure homemade spices, delivered worldwide.
            </h1>

            <p className="mt-5 max-w-[465px] text-[15.5px] leading-[1.62] text-[#E6DDD1]">
              Small-batch stone-ground turmeric, red chilli, coriander, kasuri methi, and
              Khewra Himalayan pink salt—sealed fresh for kitchens across Pakistan and over
              45 countries.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onShopAll}
                className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-6 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                <span>Shop All Spices</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onShopPinkSalt}
                className="shrink-0 whitespace-nowrap border-b border-white/60 pb-0.5 text-[14px] font-medium text-white transition-colors hover:border-[#E4B97B] hover:text-[#E4B97B] cursor-pointer"
              >
                Shop Pink Salt
              </button>
            </div>
          </div>

          <div className="mt-12 border-t border-white/15 pt-4 md:mt-16">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] font-medium text-[#DED4C7]/90">
              <span>Cash on Delivery (COD)</span>
              <span aria-hidden="true" className="text-[#E4B97B]/80">
                ·
              </span>
              <span>Bank Transfer</span>
              <span aria-hidden="true" className="text-[#E4B97B]/80">
                ·
              </span>
              <span>PAYFAST (Visa · Mastercard · UnionPay)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Editorial Purity Statement */}
      <div className="border-b border-[#E5DACB] bg-[#F3ECE2]">
        <div className="mx-auto max-w-[980px] px-5 py-10 text-center sm:px-8 md:py-12">
          <p className="font-script text-[24px] leading-snug text-[#9E3E1F] sm:text-[26px]">
            Our Honest Promise
          </p>
          <h2 className="mt-1.5 font-serif text-[clamp(1.65rem,3vw,2.3rem)] font-medium leading-[1.2] tracking-[-0.015em] text-[#261E19] [text-wrap:balance]">
            Crafted at home. Grown organically. Uncompromised in every grain.
          </h2>
          <p className="mx-auto mt-3 max-w-[64ch] text-[15px] leading-[1.68] text-[#564B43]">
            Every pinch is pure, homemade, and 100% organic—slowly stone-ground from
            whole harvest ingredients with zero fillers, zero artificial colors, and zero
            adulteration.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-[#E1D6C6] pt-4 text-[12.5px] font-semibold tracking-[0.03em] text-[#4A3E36]">
            <span>100% Homemade</span>
            <span aria-hidden="true" className="text-[#9E3E1F]">
              ·
            </span>
            <span>Pure &amp; Organic</span>
            <span aria-hidden="true" className="text-[#9E3E1F]">
              ·
            </span>
            <span>Zero Adulteration</span>
            <span aria-hidden="true" className="text-[#9E3E1F]">
              ·
            </span>
            <span>No Fillers or Dyes</span>
          </div>
        </div>
      </div>

      {/* 4-column category showcase row */}
      <div className="border-b border-[#EFE8DE] bg-[#FAF8F4]">
        <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 md:py-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_SHOWCASE.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectShowcase(item)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E7E0D6] bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4C7B7] hover:shadow-[0_10px_28px_-14px_rgba(38,30,25,0.22)] cursor-pointer"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#1A1614]">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-4 py-4">
                  <h2 className="font-serif text-[16.5px] font-medium text-[#261E19] transition-colors group-hover:text-[#9E3E1F]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-[12.5px] text-[#6D6258]">{item.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
