import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, MessageCircle } from 'lucide-react';
import { SUPPORT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/catalog';
import { MARKETPLACE_LINKS } from '../config/marketplaces';
import type { ProductCategory } from '../types';
import type { InfoPageId } from './InfoModal';

interface FooterProps {
  onSelectCategory: (category: ProductCategory) => void;
  onOpenTrackOrder: () => void;
  onOpenInfoPage: (page: InfoPageId) => void;
  onOpenAdmin: () => void;
}

const NEWSLETTER_KEY = 'anshaal_newsletter_emails';

export function Footer({
  onSelectCategory,
  onOpenTrackOrder,
  onOpenInfoPage,
  onOpenAdmin,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) return;
    try {
      const raw = localStorage.getItem(NEWSLETTER_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(cleaned)) {
        list.push(cleaned);
        localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(list));
      }
    } catch {
      // Ignore storage quota issues gracefully
    }
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#261E19] text-[#E6DDD1]">
      {/* Newsletter strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-11 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[440px]">
            <h2 className="font-serif text-[26px] font-medium leading-snug text-white">
              Fresh harvest updates &amp; family recipes.
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#C9BEB1]">
              Join the ANSHAAL NATURALS kitchen list for seasonal spice drops and
              exclusive box offers.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-[450px] flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (subscribed) setSubscribed(false);
              }}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="flex-1 rounded-lg bg-white px-4 py-3 text-[14px] text-[#261E19] placeholder:text-[#8A7F75] focus:outline-none focus:ring-2 focus:ring-[#E4B97B]"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9E3E1F] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
            >
              {subscribed ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Subscribed</span>
                </>
              ) : (
                <span>Subscribe</span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Main 4-column footer */}
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Brand slate plaque */}
          <div className="lg:col-span-3">
            <div className="w-[148px] overflow-hidden rounded-xl border border-white/10 bg-[#1B1612]">
              <img
                src="/images/footer_plaque.jpg"
                alt="Anshaal Naturals embossed slate brand emblem"
                referrerPolicy="no-referrer"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
            <p className="mt-4 max-w-[260px] text-[13px] leading-[1.6] text-[#C4B8AA]">
              Organic, homemade stone-ground spices and authentic Khewra Himalayan pink
              salt—packed fresh in aroma-lock pouches for homes in Pakistan and
              worldwide.
            </p>
          </div>

          {/* Col 2: Shop */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-[13.5px] font-semibold text-white">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#CEC3B6]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('All Products')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  All Harvest Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Himalayan Pink Salt')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Pink Salt &amp; Bath Salt
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Pure Spices')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Turmeric, Chilli, Methi &amp; Coriander
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Homemade Blends')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Homemade Spice Blends
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Bundles')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  5-Pouch Essentials Box
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Payments & Delivery */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-[13.5px] font-semibold text-white">
              Payments &amp; Delivery
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#CEC3B6]">
              <li>Cash on Delivery (COD — Across Pakistan)</li>
              <li>Direct Bank Transfer &amp; IBAN Wire</li>
              <li>PAYFAST (Pay via Debit/Credit/Wallet/Bank Account · Visa, Master, UnionPay)</li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTrackOrder}
                  className="border-b border-[#E4B97B]/60 pb-0.5 text-[#E4B97B] transition-colors hover:border-white hover:text-white cursor-pointer"
                >
                  Track an Existing Order
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Customer Care */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-[13.5px] font-semibold text-white">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#CEC3B6]">
              <li>WhatsApp: {WHATSAPP_DISPLAY}</li>
              <li>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="transition-colors hover:text-white"
                >
                  Email: {SUPPORT_EMAIL}
                </a>
              </li>
              <li>Dispatch Hub: Punjab, Pakistan</li>
              <li>Worldwide Courier: DHL Express &amp; TCS</li>
            </ul>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Assalam-o-Alaikum, I would like to place an order with Anshaal Naturals.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:border-[#E4B97B] hover:text-[#E4B97B]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-[12px] text-[#9E9285] md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-[#C4B8AA]">Official Stores:</span>
            {MARKETPLACE_LINKS.map((store) => (
              <a
                key={store.id}
                href={store.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#E6DDD1] transition-colors hover:text-[#E4B97B]"
              >
                <span>{store.name}</span>
                <ArrowUpRight className="h-3 w-3 opacity-80" />
              </a>
            ))}
          </div>

          <p>
            © {new Date().getFullYear()} Anshaal Naturals. All rights reserved.{' '}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            Pure · Natural · Authentic
          </p>
        </div>

        {/* Policy & Company Links */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-[12.5px] text-[#CEC3B6]">
          {(
            [
              { id: 'refunds', label: 'Refund and Returns Policy' },
              { id: 'privacy', label: 'Privacy Policy' },
              { id: 'terms', label: 'Terms & Conditions' },
              { id: 'about', label: 'About us' },
              { id: 'contact', label: 'Contact us' },
            ] as const
          ).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onOpenInfoPage(link.id)}
              className="transition-colors hover:text-[#E4B97B] cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-[#E4B97B] transition-colors hover:text-white cursor-pointer"
          >
            Admin Panel
          </button>
        </div>
      </div>
    </footer>
  );
}
