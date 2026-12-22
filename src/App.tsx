import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  CATEGORIES,
  CURRENCIES,
  PRODUCTS,
  SAMPLE_ORDERS,
} from './data/catalog';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { StorySection } from './components/StorySection';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { TrackOrderModal } from './components/TrackOrderModal';
import { AdSenseSlot } from './components/AdSenseSlot';
import { AD_SLOTS } from './config/adsense';
import { LaunchSaleSection } from './components/LaunchSaleSection';
import { DEFAULT_STORE_SETTINGS, computeSalePricePkr } from './config/sale';
import { CustomerReviewsSection } from './components/CustomerReviewsSection';
import { RecentOrdersSection } from './components/RecentOrdersSection';
import { InfoModal, type InfoPageId } from './components/InfoModal';
import { AccountModal, type CustomerAccount } from './components/AccountModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  fetchProductOverrides,
  fetchRecentPublicTracking,
  fetchStoreSettings,
  type PublicOrderTracking,
} from './lib/firebase';
import type {
  CartItem,
  CategoryShowcaseItem,
  CurrencyCode,
  PlacedOrder,
  Product,
  ProductCategory,
  ProductOverride,
  ProductVariant,
  StoreSettings,
} from './types';

const CART_STORAGE_KEY = 'anshaal_cart_v1';
const ORDERS_STORAGE_KEY = 'anshaal_orders_v1';
const ACCOUNT_STORAGE_KEY = 'anshaal_account_v1';

export default function App() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All Products');
  const [searchQuery, setSearchQuery] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');
  const [selectedRegionId, setSelectedRegionId] = useState('pakistan');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<PlacedOrder[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      const parsed: PlacedOrder[] = saved ? JSON.parse(saved) : [];
      const hasOnlyOldSingleSample =
        parsed.length === 1 && parsed[0].orderId === 'AN-2026-1042';
      return parsed.length > 0 && !hasOnlyOldSingleSample ? parsed : SAMPLE_ORDERS;
    } catch {
      return SAMPLE_ORDERS;
    }
  });

  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackInitialId, setTrackInitialId] = useState('');
  const [detailModal, setDetailModal] = useState<{
    product: Product;
    variantIndex: number;
  } | null>(null);
  const [activeInfoPage, setActiveInfoPage] = useState<InfoPageId | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [liveTracking, setLiveTracking] = useState<PublicOrderTracking[]>([]);
  const [saleSettings, setSaleSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );
  const [productOverrides, setProductOverrides] = useState<
    Record<string, ProductOverride>
  >({});
  const [account, setAccount] = useState<CustomerAccount | null>(() => {
    try {
      const saved = localStorage.getItem(ACCOUNT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (account) {
        localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
      } else {
        localStorage.removeItem(ACCOUNT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [account]);

  useEffect(() => {
    // Dynamic canonical URL and OpenGraph URL for SEO across custom domain or previews
    try {
      const url = `${window.location.origin}${window.location.pathname}`;
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = url;

      let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
      if (!ogUrl) {
        ogUrl = document.createElement('meta');
        ogUrl.setAttribute('property', 'og:url');
        document.head.appendChild(ogUrl);
      }
      ogUrl.content = url;
    } catch {
      // Ignore DOM edge cases
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchRecentPublicTracking(6)
      .then((rows) => {
        if (active && rows.length > 0) setLiveTracking(rows);
      })
      .catch(() => {
        // Keep local orders gracefully if offline
      });
    fetchStoreSettings()
      .then((settings) => {
        if (active && settings) setSaleSettings(settings);
      })
      .catch(() => {
        // Keep default sale settings gracefully
      });
    fetchProductOverrides()
      .then((overrides) => {
        if (active) setProductOverrides(overrides);
      })
      .catch(() => {
        // Keep base catalog prices/stock gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  const mergedOrders = useMemo(() => {
    const byId = new Map<string, PlacedOrder>();
    orders.forEach((o) => byId.set(o.orderId, o));
    liveTracking.forEach((t) => {
      const existing = byId.get(t.orderId);
      if (existing) {
        byId.set(t.orderId, {
          ...existing,
          statusStep: t.statusStep,
          courier: t.courier,
          trackingCode: t.trackingCode,
        });
      } else {
        byId.set(t.orderId, {
          orderId: t.orderId,
          createdAt: t.createdAt,
          customerName: t.displayName,
          phone: '',
          email: '',
          address: '',
          city: t.city,
          postalCode: '',
          regionId: 'pakistan',
          regionName: t.regionName,
          paymentMethod: 'cod',
          currency: t.currency,
          subtotalPkr: t.totalPkr,
          shippingPkr: 0,
          totalPkr: t.totalPkr,
          items: t.itemSummaries.map((s) => ({
            productId: s.name.toLowerCase().replace(/\s+/g, '-'),
            variantLabel: s.variantLabel,
            unitPricePkr: 0,
            name: s.name,
            image: s.image,
            origin: '',
            quantity: s.quantity,
          })),
          statusStep: t.statusStep,
          courier: t.courier,
          trackingCode: t.trackingCode,
        });
      }
    });
    return Array.from(byId.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }, [orders, liveTracking]);

  const effectiveProducts = useMemo<Product[]>(() => {
    return PRODUCTS.map((product) => {
      const override = productOverrides[product.id];
      if (!override) return product;
      const mergedVariants = product.variants.map((variant, idx) => ({
        ...variant,
        pricePkr: override.variantPricesPkr[idx] ?? variant.pricePkr,
      }));
      return {
        ...product,
        inStock: override.inStock,
        variants: mergedVariants,
      };
    });
  }, [productOverrides]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return effectiveProducts.filter((product) => {
      const matchesCategory =
        activeCategory === 'All Products' || product.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.origin.toLowerCase().includes(q) ||
        (product.tag?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [effectiveProducts, activeCategory, searchQuery]);

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategory = (category: ProductCategory, search = '') => {
    setActiveCategory(category);
    setSearchQuery(search);
    scrollToSection('shop');
  };

  const handleSelectShowcase = (item: CategoryShowcaseItem) => {
    handleSelectCategory(item.targetCategory, item.searchHint ?? '');
  };

  const handleAddToBag = (product: Product, variant: ProductVariant, qty = 1) => {
    if (product.inStock === false) return;
    const unitPricePkr = computeSalePricePkr(variant.pricePkr, saleSettings);
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.variantLabel === variant.label
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          unitPricePkr,
          quantity: next[idx].quantity + qty,
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantLabel: variant.label,
          unitPricePkr,
          name: product.name,
          image: product.image,
          origin: product.origin,
          quantity: qty,
        },
      ];
    });
  };

  const handleUpdateQuantity = (
    productId: string,
    variantLabel: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantLabel === variantLabel
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantLabel: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantLabel === variantLabel)
      )
    );
  };

  const handlePlaceOrder = (order: PlacedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    if (!account && order.email.trim()) {
      setAccount({
        name: order.customerName,
        email: order.email.trim().toLowerCase(),
      });
    }
  };

  const handleReorder = (order: PlacedOrder) => {
    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((orderItem) => {
        const idx = next.findIndex(
          (i) =>
            i.productId === orderItem.productId &&
            i.variantLabel === orderItem.variantLabel
        );
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + orderItem.quantity,
          };
        } else {
          next.push({ ...orderItem });
        }
      });
      return next;
    });
    setBagOpen(true);
  };

  const handleOpenTrackOrder = (orderId = '') => {
    setTrackInitialId(orderId);
    setTrackOpen(true);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAF8F4] text-[#261E19]">
      <Header
        bagCount={bagCount}
        accountName={account?.name ?? null}
        saleSettings={saleSettings}
        showAnnouncement={showAnnouncement}
        onDismissAnnouncement={() => setShowAnnouncement(false)}
        onOpenBag={() => setBagOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onNavigateShop={() => handleSelectCategory('All Products')}
        onNavigateSale={() => scrollToSection('launch-sale')}
        onNavigatePinkSalt={() => handleSelectCategory('Himalayan Pink Salt')}
        onNavigateStory={() => scrollToSection('story')}
        onOpenTrackOrder={() => handleOpenTrackOrder()}
      />

      <main>
        <Hero
          onShopAll={() => handleSelectCategory('All Products')}
          onShopPinkSalt={() => handleSelectCategory('Himalayan Pink Salt')}
          onSelectShowcase={handleSelectShowcase}
        />

        <LaunchSaleSection
          products={effectiveProducts}
          saleSettings={saleSettings}
          currency={currency}
          onAddToBag={(p, v) => handleAddToBag(p, v, 1)}
          onViewDetails={(p, idx) =>
            setDetailModal({ product: p, variantIndex: idx })
          }
          onShopAll={() => handleSelectCategory('All Products')}
        />

        <AdSenseSlot config={AD_SLOTS.topBanner} surfaceClassName="bg-[#FAF8F4]" />

        {/* Shop / Best Sellers Catalog */}
        <section id="shop" className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 md:py-16">
          <div className="flex flex-col gap-5 border-b border-[#E8E0D5] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[12.5px] font-semibold text-[#9E3E1F]">
                Best Sellers &amp; Fresh Pouches
              </p>
              <h2 className="mt-1.5 font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-[1.15] text-[#261E19]">
                Pure Spices, Pink Salt &amp; Mineral Bath Salt
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-[250px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#857A70]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search haldi, pink salt, masala..."
                  aria-label="Search spices and salts"
                  className="w-full rounded-lg border border-[#E3DBD0] bg-white py-2.5 pl-10 pr-8 text-[13.5px] text-[#261E19] placeholder:text-[#8A7F75] focus:border-[#9E3E1F] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#857A70] hover:text-[#261E19] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="relative shrink-0">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  aria-label="Display currency"
                  className="w-full appearance-none rounded-lg border border-[#E3DBD0] bg-white py-2.5 pl-3.5 pr-9 text-[13.5px] font-medium text-[#261E19] focus:border-[#9E3E1F] focus:outline-none sm:w-auto cursor-pointer"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <option key={code} value={code}>
                      {CURRENCIES[code].label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6057]" />
              </div>
            </div>
          </div>

          {/* Filter tabs + item count */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1 rounded-xl bg-[#F3ECE2] p-1">
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#9E3E1F] text-white'
                        : 'text-[#4F443C] hover:bg-white/60 hover:text-[#261E19]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <p className="text-[13px] tabular-nums text-[#6D6258]">
              Showing {filteredProducts.length} of {PRODUCTS.length} items
            </p>
          </div>

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  saleSettings={saleSettings}
                  currency={currency}
                  onAddToBag={(p, v) => handleAddToBag(p, v, 1)}
                  onViewDetails={(p, idx) =>
                    setDetailModal({ product: p, variantIndex: idx })
                  }
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-[#E7E0D6] bg-white px-6 py-14 text-center">
              <h3 className="font-serif text-[22px] font-medium text-[#261E19]">
                No products matched “{searchQuery}”
              </h3>
              <p className="mt-2 text-[14px] text-[#665B52]">
                Try searching for turmeric, pink salt, bath salt, methi, or garam masala.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All Products');
                }}
                className="mt-5 rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                Show All 11 Products
              </button>
            </div>
          )}
        </section>

        <AdSenseSlot
          config={AD_SLOTS.midCatalogBanner}
          surfaceClassName="bg-[#FAF8F4]"
        />

        <StorySection
          currency={currency}
          selectedRegionId={selectedRegionId}
          onSelectRegion={setSelectedRegionId}
        />

        <CustomerReviewsSection />

        <RecentOrdersSection
          orders={mergedOrders}
          currency={currency}
          account={account}
          onOpenAccount={() => setAccountOpen(true)}
        />

        <AdSenseSlot
          config={AD_SLOTS.preFooterBanner}
          surfaceClassName="bg-[#FAF8F4] pb-4"
        />
      </main>

      <Footer
        onSelectCategory={(cat) => handleSelectCategory(cat)}
        onOpenTrackOrder={() => handleOpenTrackOrder()}
        onOpenInfoPage={(page) => setActiveInfoPage(page)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <ProductModal
        product={detailModal?.product ?? null}
        initialVariantIndex={detailModal?.variantIndex ?? 0}
        saleSettings={saleSettings}
        currency={currency}
        onClose={() => setDetailModal(null)}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        open={bagOpen}
        items={cart}
        saleSettings={saleSettings}
        currency={currency}
        selectedRegionId={selectedRegionId}
        onSelectRegion={setSelectedRegionId}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setBagOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        saleSettings={saleSettings}
        currency={currency}
        selectedRegionId={selectedRegionId}
        account={account}
        onSelectRegion={setSelectedRegionId}
        onClose={() => setCheckoutOpen(false)}
        onPlaceOrder={handlePlaceOrder}
        onTrackOrder={(orderId) => handleOpenTrackOrder(orderId)}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <TrackOrderModal
        open={trackOpen}
        orders={mergedOrders}
        initialOrderId={trackInitialId}
        onClose={() => setTrackOpen(false)}
      />

      <AccountModal
        open={accountOpen}
        account={account}
        orders={mergedOrders}
        onClose={() => setAccountOpen(false)}
        onLogin={(acc) => setAccount(acc)}
        onLogout={() => setAccount(null)}
        onTrackOrder={(orderId) => handleOpenTrackOrder(orderId)}
        onReorder={handleReorder}
      />

      <AdminPanelModal
        open={adminOpen}
        saleSettings={saleSettings}
        productOverrides={productOverrides}
        onStoreSettingsChange={(next) => setSaleSettings(next)}
        onProductOverridesChange={(next) => setProductOverrides(next)}
        onClose={() => setAdminOpen(false)}
      />

      <InfoModal
        page={activeInfoPage}
        onClose={() => setActiveInfoPage(null)}
      />

      <WhatsAppFloat />
      </div>
    </ErrorBoundary>
  );
}
