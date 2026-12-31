import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { DEFAULT_STORE_SETTINGS } from '../config/sale';
import { CURRENCIES } from '../data/catalog';
import type { CurrencyCode, StoreSettings } from '../types';

interface HeaderProps {
  bagCount: number;
  accountName?: string | null;
  saleSettings?: StoreSettings;
  currency: CurrencyCode;
  searchQuery: string;
  showAnnouncement: boolean;
  onDismissAnnouncement: () => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onSearchChange: (query: string) => void;
  onSearchSubmit: (query: string) => void;
  onOpenBag: () => void;
  onOpenAccount: () => void;
  onNavigateHome: () => void;
  onNavigateShop: () => void;
  onNavigateSale: () => void;
  onNavigatePinkSalt: () => void;
  onNavigateGuides: () => void;
  onNavigateStory: () => void;
  onOpenTrackOrder: () => void;
}

export function Header({
  bagCount,
  accountName,
  saleSettings = DEFAULT_STORE_SETTINGS,
  currency,
  searchQuery,
  showAnnouncement,
  onDismissAnnouncement,
  onCurrencyChange,
  onSearchChange,
  onSearchSubmit,
  onOpenBag,
  onOpenAccount,
  onNavigateHome,
  onNavigateShop,
  onNavigateSale,
  onNavigatePinkSalt,
  onNavigateGuides,
  onNavigateStory,
  onOpenTrackOrder,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const saleVisible = saleSettings.saleActive && saleSettings.discountPercent > 0;

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const handleSearchFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const currencyCodes = Object.keys(CURRENCIES) as CurrencyCode[];

  return (
    <>
      {showAnnouncement && (
        <div className="relative overflow-hidden bg-[#1A1410] py-2 pr-10 text-[12px] font-medium tracking-[0.02em] text-[#F5EFE6]">
          <div className="animate-ticker" role="marquee" aria-label="Store announcements">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex shrink-0 items-center gap-8 pr-8"
              >
                {saleVisible ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span className="font-semibold text-[#E4B97B]">
                        Grand Launch Sale:
                      </span>
                      <span>
                        {saleSettings.discountPercent}% Off Everything for Our 1st Month
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-[#E4B97B]">
                      ·
                    </span>
                    <span className="whitespace-nowrap">
                      Promo Code:{' '}
                      <strong className="font-mono font-semibold text-[#E4B97B]">
                        {saleSettings.promoCode}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-[#E4B97B]">
                      ·
                    </span>
                  </>
                ) : null}
                <span className="whitespace-nowrap">
                  <strong className="font-semibold text-[#E4B97B]">
                    100% Homemade &amp; Organic Spices
                  </strong>{' '}
                  — Zero Adulteration, Fillers or Dyes
                </span>
                <span aria-hidden="true" className="text-[#E4B97B]">
                  ·
                </span>
                <span className="whitespace-nowrap">
                  Free Shipping across Pakistan on orders over{' '}
                  <strong className="font-semibold text-white">PKR 1,000</strong>
                </span>
                <span aria-hidden="true" className="text-[#E4B97B]">
                  ·
                </span>
                <span className="whitespace-nowrap">
                  Worldwide Express Delivery to 45+ Countries
                </span>
                <span aria-hidden="true" className="text-[#E4B97B]">
                  ·
                </span>
              </div>
            ))}
          </div>

          {/* Right fade mask behind close button */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#1A1410] via-[#1A1410]/90 to-transparent"
          />
          <button
            type="button"
            onClick={onDismissAnnouncement}
            aria-label="Dismiss announcement"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#C8BDB1] transition-colors hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 w-full border-b border-[#E7E0D6] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-2.5 sm:px-8 xl:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigateHome();
            }}
            className="shrink-0 whitespace-nowrap transition-opacity hover:opacity-85"
            aria-label="Anshaal Naturals Home"
          >
            <BrandMark />
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 text-[14px] font-medium text-[#4A3E36] xl:flex"
          >
            <button
              type="button"
              onClick={onNavigateShop}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#9E3E1F] cursor-pointer"
            >
              Shop
            </button>
            {saleVisible && (
              <button
                type="button"
                onClick={onNavigateSale}
                className="shrink-0 whitespace-nowrap font-semibold text-[#9E3E1F] transition-colors hover:text-[#843218] cursor-pointer"
              >
                {saleSettings.discountPercent}% Off Sale
              </button>
            )}
            <button
              type="button"
              onClick={onNavigatePinkSalt}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#9E3E1F] cursor-pointer"
            >
              Pink Salt
            </button>
            <a
              href="/guides"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigateGuides();
              }}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#9E3E1F] cursor-pointer"
            >
              Guides
            </a>
            <button
              type="button"
              onClick={onNavigateStory}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#9E3E1F] cursor-pointer"
            >
              Our Story
            </button>
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#9E3E1F] cursor-pointer"
            >
              Track Order
            </button>
          </nav>

          {/* Zone 3: Search + Currency + Login + Bag (all matching #9E3E1F button scheme) + mobile toggle */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Search button (same color, font, and size as Login) */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchOpen((prev) => !prev);
              }}
              aria-expanded={searchOpen}
              aria-label="Search products"
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-3 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] sm:px-4 cursor-pointer"
            >
              {searchOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Currency selector button (same color, font, and size as Login) */}
            <div className="relative hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] focus-within:ring-2 focus-within:ring-[#E4B97B] sm:inline-flex">
              <span>{currency}</span>
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                aria-label="Display currency"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                {currencyCodes.map((code) => (
                  <option key={code} value={code} className="bg-white text-[#261E19]">
                    {CURRENCIES[code].label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenAccount}
              className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] sm:inline-flex cursor-pointer"
            >
              <User className="h-4 w-4" />
              <span className="max-w-[110px] truncate capitalize">
                {accountName ? accountName.split(' ')[0] : 'Login'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-3.5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] sm:px-4 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="tabular-nums">Bag ({bagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7E0D6] text-[#261E19] xl:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Top Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E7E0D6] bg-[#FAF8F4]">
            <form
              onSubmit={handleSearchFormSubmit}
              className="mx-auto flex max-w-[1280px] items-center gap-2.5 px-5 py-3 sm:px-8"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#857A70]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search haldi, pink salt, bath salt, garam masala..."
                  aria-label="Search spices and salts"
                  className="w-full rounded-lg border border-[#DFD6CA] bg-white py-2.5 pl-10 pr-9 text-[14px] text-[#261E19] placeholder:text-[#8A7F75] focus:border-[#9E3E1F] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#857A70] hover:text-[#261E19] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                Go
              </button>
            </form>
          </div>
        )}

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#E7E0D6] bg-white px-5 py-4 xl:hidden"
          >
            <div className="flex flex-col gap-3 text-[15px] font-medium text-[#261E19]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateShop();
                }}
                className="py-1.5 text-left transition-colors hover:text-[#9E3E1F]"
              >
                Shop
              </button>
              {saleVisible && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateSale();
                  }}
                  className="py-1.5 text-left font-semibold text-[#9E3E1F]"
                >
                  {saleSettings.discountPercent}% Off Launch Sale
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigatePinkSalt();
                }}
                className="py-1.5 text-left transition-colors hover:text-[#9E3E1F]"
              >
                Pink Salt
              </button>
              <a
                href="/guides"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateGuides();
                }}
                className="py-1.5 text-left transition-colors hover:text-[#9E3E1F]"
              >
                Kitchen Guides
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateStory();
                }}
                className="py-1.5 text-left transition-colors hover:text-[#9E3E1F]"
              >
                Our Story
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTrackOrder();
                }}
                className="py-1.5 text-left transition-colors hover:text-[#9E3E1F]"
              >
                Track Order
              </button>
              <div className="mt-2 flex flex-col gap-2 sm:hidden">
                <div className="relative inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#9E3E1F] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218]">
                  <span>Currency: {CURRENCIES[currency].label}</span>
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <select
                    value={currency}
                    onChange={(e) => {
                      onCurrencyChange(e.target.value as CurrencyCode);
                      setMobileMenuOpen(false);
                    }}
                    aria-label="Display currency"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  >
                    {currencyCodes.map((code) => (
                      <option key={code} value={code} className="bg-white text-[#261E19]">
                        {CURRENCIES[code].label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAccount();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#9E3E1F] px-4 py-2.5 text-center text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
                >
                  <User className="h-4 w-4" />
                  <span className="capitalize">
                    {accountName ? `${accountName} · Orders` : 'Login / My Orders'}
                  </span>
                </button>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
