import { useState } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { DEFAULT_STORE_SETTINGS } from '../config/sale';
import type { StoreSettings } from '../types';

interface HeaderProps {
  bagCount: number;
  accountName?: string | null;
  saleSettings?: StoreSettings;
  showAnnouncement: boolean;
  onDismissAnnouncement: () => void;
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
  showAnnouncement,
  onDismissAnnouncement,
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
  const saleVisible = saleSettings.saleActive && saleSettings.discountPercent > 0;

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
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-5 py-2.5 sm:px-8">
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
            className="hidden items-center gap-8 text-[14px] font-medium text-[#4A3E36] md:flex"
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

          {/* Zone 3: Login / Account + Primary Bag action + mobile toggle */}
          <div className="flex shrink-0 items-center gap-2.5">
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
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="tabular-nums">Bag ({bagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7E0D6] text-[#261E19] md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#E7E0D6] bg-white px-5 py-4 md:hidden"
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
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAccount();
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#9E3E1F] px-4 py-2.5 text-center text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                <User className="h-4 w-4" />
                <span className="capitalize">
                  {accountName ? `${accountName} · Orders` : 'Login / My Orders'}
                </span>
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
