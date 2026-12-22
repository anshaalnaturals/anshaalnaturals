import { ArrowUpRight, Globe } from 'lucide-react';
import { SHIPPING_REGIONS, formatMoney } from '../data/catalog';
import { MARKETPLACE_LINKS } from '../config/marketplaces';
import type { CurrencyCode } from '../types';

interface StorySectionProps {
  currency: CurrencyCode;
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
}

export function StorySection({
  currency,
  selectedRegionId,
  onSelectRegion,
}: StorySectionProps) {
  const activeRegion =
    SHIPPING_REGIONS.find((r) => r.id === selectedRegionId) ?? SHIPPING_REGIONS[0];

  return (
    <section id="story" className="border-t border-[#EAE1D5] bg-[#F3ECE2] py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Our Story & Purity Promise split */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl bg-[#262626] shadow-[0_22px_50px_-24px_rgba(24,18,14,0.45)]">
              <img
                src="/images/story_plaque.jpg"
                alt="Anshaal Naturals embossed brass logo plaque on dark slate stone"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-[12.5px] font-semibold text-[#9E3E1F]">
              Our Story &amp; Purity Promise
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.9rem,3.4vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[#261E19] [text-wrap:balance]">
              Pure. Natural. Authentic — prepared like a family kitchen, packed for the
              world.
            </h2>
            <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.68] text-[#564B43]">
              Every ANSHAAL NATURALS pouch carries one honest guarantee: single-origin
              whole ingredients, true net weight, and zero fillers or artificial colors.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-7 border-t border-[#DFD5C7] pt-7 sm:grid-cols-3">
              <div>
                <h3 className="font-serif text-[16.5px] font-medium leading-snug text-[#261E19]">
                  <span className="text-[#9E3E1F]">01.</span> Direct Farm &amp; Khewra
                  Sourcing
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#5B5047]">
                  Whole Kasur turmeric, aromatic Kasuri methi, sun-dried red chilies, and
                  unrefined Khewra pink salt sourced directly from trusted growers—never
                  dusty wholesale mixes.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-[16.5px] font-medium leading-snug text-[#261E19]">
                  <span className="text-[#9E3E1F]">02.</span> Homemade Small-Batch Stone
                  Milling
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#5B5047]">
                  Spices are hand-sorted, washed, sun-dried, and milled slowly in cool
                  weekly micro-batches to protect natural color, curcumin potency, and
                  essential aromatic oils.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-[16.5px] font-medium leading-snug text-[#261E19]">
                  <span className="text-[#9E3E1F]">03.</span> Aroma-Lock Worldwide
                  Packaging
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#5B5047]">
                  Every domestic pouch and international export parcel is sealed in our
                  signature light-blocking zip-lock matte bags—arriving fragrant from
                  Lahore to Dubai, London, and Toronto.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Worldwide Shipping Calculator */}
        <div className="mt-16 rounded-2xl border border-[#E7DDD0] bg-white p-6 shadow-[0_14px_40px_-24px_rgba(38,30,25,0.16)] sm:p-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-[440px]">
              <p className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#9E3E1F]">
                <Globe className="h-3.5 w-3.5" />
                <span>Worldwide Shipping Calculator</span>
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.6rem,2.6vw,2.15rem)] font-medium leading-[1.18] text-[#261E19] [text-wrap:balance]">
                Delivered fresh across Pakistan and over 45 countries.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1 rounded-xl bg-[#F3ECE2] p-1.5 lg:max-w-[520px]">
              {SHIPPING_REGIONS.map((region) => {
                const active = region.id === activeRegion.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => onSelectRegion(region.id)}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#9E3E1F] text-white'
                        : 'text-[#4F443C] hover:bg-white/60 hover:text-[#261E19]'
                    }`}
                  >
                    {region.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#ECE4D9] pt-7 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[12px] font-medium text-[#7A6F65]">Selected Region</p>
              <p className="mt-1 text-[15.5px] font-semibold text-[#261E19]">
                {activeRegion.regionName}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[#665B52]">
                {activeRegion.citiesLine}
              </p>
            </div>

            <div>
              <p className="text-[12px] font-medium text-[#7A6F65]">
                Courier &amp; Transit Time
              </p>
              <p className="mt-1 text-[15.5px] font-semibold text-[#261E19]">
                {activeRegion.transitTime}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[#665B52]">
                {activeRegion.courier}
              </p>
            </div>

            <div>
              <p className="text-[12px] font-medium text-[#7A6F65]">Shipping Rate</p>
              <p className="mt-1 text-[15.5px] font-semibold tabular-nums text-[#261E19]">
                {formatMoney(activeRegion.ratePkr, currency)} flat
              </p>
              <p className="mt-1.5 text-[12.5px] font-medium text-[#9E3E1F]">
                {activeRegion.rateNote}
              </p>
            </div>

            <div>
              <p className="text-[12px] font-medium text-[#7A6F65]">Accepted Payments</p>
              <p className="mt-1 text-[15.5px] font-semibold text-[#261E19]">
                {activeRegion.acceptedPayments}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[#665B52]">
                {activeRegion.paymentNote}
              </p>
            </div>
          </div>
        </div>

        {/* Official Marketplaces Strip */}
        <div className="mt-10 rounded-2xl border border-[#E7DDD0] bg-white p-6 shadow-[0_12px_32px_-22px_rgba(38,30,25,0.14)] sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[12px] font-semibold text-[#9E3E1F]">
                Official Marketplaces
              </p>
              <h3 className="mt-1 font-serif text-[22px] font-medium text-[#261E19] sm:text-[24px]">
                Also shop Anshaal Naturals on
              </h3>
            </div>
            <p className="text-[13px] text-[#6B6057]">
              Prefer ordering through your favorite marketplace? Visit our official stores.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MARKETPLACE_LINKS.map((store) => (
              <a
                key={store.id}
                href={store.url}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-[#E7E0D6] bg-[#FAF8F4] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9E3E1F]/50 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-serif text-[20px] font-semibold leading-none text-[#261E19] transition-colors group-hover:text-[#9E3E1F]">
                      {store.name}
                    </p>
                    <p className="mt-1.5 text-[11.5px] font-medium text-[#9E3E1F]">
                      {store.regionNote}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8A7F75] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#9E3E1F]" />
                </div>
                <p className="mt-3 border-t border-[#EAE2D6] pt-2.5 text-[12.5px] text-[#5B5047]">
                  {store.tagline}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
