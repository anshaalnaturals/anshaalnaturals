import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Share2,
} from 'lucide-react';
import {
  META_FEED_CSV_URL,
  META_FEED_XML_URL,
  buildMetaCatalogRows,
  buildSocialCaption,
  serializeMetaCatalogCsv,
  type SocialPostMode,
} from '../lib/metaCatalog';
import type { Product, StoreSettings } from '../types';

interface AdminMetaSocialTabProps {
  products: Product[];
  saleSettings: StoreSettings;
}

export function AdminMetaSocialTab({
  products,
  saleSettings,
}: AdminMetaSocialTabProps) {
  const [selectedProductId, setSelectedProductId] = useState(
    products[0]?.id ?? 'himalayan-pink-salt'
  );
  const [postMode, setPostMode] = useState<SocialPostMode>('product');
  const [city, setCity] = useState('Lahore');
  const [copiedFeed, setCopiedFeed] = useState<'xml' | 'csv' | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ?? products[0];

  const variantCount = useMemo(
    () => products.reduce((sum, p) => sum + p.variants.length, 0),
    [products]
  );

  const caption = useMemo(
    () =>
      selectedProduct
        ? buildSocialCaption({
            product: selectedProduct,
            saleSettings,
            mode: postMode,
            city,
          })
        : '',
    [selectedProduct, saleSettings, postMode, city]
  );

  const copyText = async (value: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(value);
      onDone();
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      onDone();
    }
  };

  const handleDownloadCsv = () => {
    const rows = buildMetaCatalogRows(products, saleSettings);
    const csv = serializeMetaCatalogCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'anshaal-naturals-meta-catalog.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-5 space-y-6">
      {/* Meta Commerce Manager Catalog Feed */}
      <section className="rounded-xl border border-[#E7DDD0] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4">
          <div>
            <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
              Meta Commerce Catalog Feed (Free Auto-Sync)
            </h3>
            <p className="mt-0.5 text-[13px] text-[#6D6258]">
              Connect once in Meta Commerce Manager to sync all {products.length}{' '}
              products ({variantCount} pack sizes) to Facebook &amp; Instagram.
            </p>
          </div>
          <a
            href="https://business.facebook.com/commerce"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-[#FAF8F4] px-3.5 py-2 text-[12.5px] font-semibold text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F]"
          >
            <span>Open Commerce Manager</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex flex-col gap-2 rounded-lg border border-[#EAE1D5] bg-[#FAF8F4] p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-[#7A6F65]">
                Scheduled XML Feed URL (Recommended for Meta)
              </p>
              <p className="truncate font-mono text-[12.5px] text-[#261E19]">
                {META_FEED_XML_URL}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                void copyText(META_FEED_XML_URL, () => {
                  setCopiedFeed('xml');
                  window.setTimeout(() => setCopiedFeed(null), 2000);
                })
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#9E3E1F] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
            >
              {copiedFeed === 'xml' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied URL</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy XML URL</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col gap-2 rounded-lg border border-[#EAE1D5] bg-[#FAF8F4] p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-[#7A6F65]">
                CSV Feed URL (Alternative)
              </p>
              <p className="truncate font-mono text-[12.5px] text-[#261E19]">
                {META_FEED_CSV_URL}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  void copyText(META_FEED_CSV_URL, () => {
                    setCopiedFeed('csv');
                    window.setTimeout(() => setCopiedFeed(null), 2000);
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-white px-3 py-2 text-[12.5px] font-medium text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] cursor-pointer"
              >
                {copiedFeed === 'csv' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2F5330]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy CSV URL</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-white px-3 py-2 text-[12.5px] font-medium text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Live CSV</span>
              </button>
            </div>
          </div>
        </div>

        <ol className="mt-4 list-decimal space-y-1 pl-5 text-[12.5px] leading-[1.6] text-[#5B5047]">
          <li>
            In <strong>Meta Commerce Manager</strong>, open your Catalog →{' '}
            <strong>Data Sources → Add Items → Data Feed</strong>.
          </li>
          <li>
            Paste the <strong>XML Feed URL</strong> above and pick{' '}
            <strong>Scheduled Feed (Daily)</strong> — or upload the{' '}
            <strong>Live CSV</strong> file to reflect your latest Admin price/sale edits.
          </li>
        </ol>
      </section>

      {/* Ready-to-Post Facebook & Instagram Caption Helper */}
      <section className="rounded-xl border border-[#E7DDD0] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4">
          <div>
            <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
              Facebook &amp; Instagram Post Helper (Meta Business Suite)
            </h3>
            <p className="mt-0.5 text-[13px] text-[#6D6258]">
              Generate safe, ready-to-schedule captions with zero private customer
              details exposed.
            </p>
          </div>
          <a
            href="https://business.facebook.com/latest/home"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#9E3E1F] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#843218]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Open Meta Business Suite</span>
          </a>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <p className="mb-1.5 text-[12px] font-medium text-[#5B5047]">
                Post Type
              </p>
              <div className="flex flex-wrap gap-1 rounded-lg bg-[#EFE7DC] p-1">
                {(
                  [
                    { id: 'product', label: 'Product' },
                    { id: 'sale', label: 'Sale Promo' },
                    { id: 'shipped', label: 'Order Shipped' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setPostMode(mode.id)}
                    className={`flex-1 rounded-md px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      postMode === mode.id
                        ? 'bg-[#9E3E1F] text-white'
                        : 'text-[#4F443C] hover:bg-white/60 hover:text-[#261E19]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="meta-product-select"
                className="block text-[12px] font-medium text-[#5B5047]"
              >
                Choose Product
              </label>
              <select
                id="meta-product-select"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 text-[13.5px] text-[#261E19] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {postMode === 'shipped' && (
              <div>
                <label
                  htmlFor="meta-city-input"
                  className="block text-[12px] font-medium text-[#5B5047]"
                >
                  Delivery City (City Only — No Customer Name/Phone)
                </label>
                <input
                  id="meta-city-input"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore, Karachi, Dubai..."
                  className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {selectedProduct && (
              <div className="flex items-center gap-3 rounded-xl border border-[#EAE1D5] bg-[#FAF8F4] p-3">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#1A1614]">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-[#261E19]">
                    {selectedProduct.name}
                  </p>
                  <p className="text-[12px] text-[#6D6258]">
                    {selectedProduct.origin}
                  </p>
                  <a
                    href={selectedProduct.image}
                    download
                    className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#9E3E1F] hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Pouch Photo</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col lg:col-span-7">
            <label
              htmlFor="meta-caption-output"
              className="block text-[12px] font-medium text-[#5B5047]"
            >
              Ready-to-Paste Caption (Facebook &amp; Instagram)
            </label>
            <textarea
              id="meta-caption-output"
              readOnly
              rows={9}
              value={caption}
              className="mt-1 w-full flex-1 rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] p-3.5 text-[13px] leading-[1.6] text-[#261E19] focus:border-[#9E3E1F] focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  void copyText(caption, () => {
                    setCopiedCaption(true);
                    window.setTimeout(() => setCopiedCaption(false), 2000);
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E3E1F] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                {copiedCaption ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Caption Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Caption</span>
                  </>
                )}
              </button>
              <span className="text-[12px] text-[#6D6258]">
                Paste into Meta Business Suite &amp; schedule both FB + IG together.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
