import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  MessageCircle,
  Save,
  Send,
  Share2,
  Zap,
} from 'lucide-react';
import {
  META_FEED_CSV_URL,
  META_FEED_XML_URL,
  buildMetaCatalogRows,
  buildProductOrderUrl,
  buildSocialCaption,
  buildWhatsAppOrderUrl,
  isValidSocialWebhookUrl,
  sendSocialWebhook,
  serializeMetaCatalogCsv,
  type SocialPostMode,
} from '../lib/metaCatalog';
import { saveSocialAutomationSettings } from '../lib/firebase';
import type {
  Product,
  SocialAutomationSettings,
  StoreSettings,
} from '../types';

interface AdminMetaSocialTabProps {
  products: Product[];
  saleSettings: StoreSettings;
  socialAutomation: SocialAutomationSettings;
  onSocialAutomationChange: (next: SocialAutomationSettings) => void;
}

export function AdminMetaSocialTab({
  products,
  saleSettings,
  socialAutomation,
  onSocialAutomationChange,
}: AdminMetaSocialTabProps) {
  const [selectedProductId, setSelectedProductId] = useState(
    products[0]?.id ?? 'himalayan-pink-salt'
  );
  const [postMode, setPostMode] = useState<SocialPostMode>('product');
  const [city, setCity] = useState('Lahore');
  const [copiedFeed, setCopiedFeed] = useState<'xml' | 'csv' | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedLink, setCopiedLink] = useState<'product' | 'whatsapp' | null>(
    null
  );

  const [draftWebhookUrl, setDraftWebhookUrl] = useState(
    socialAutomation.webhookUrl
  );
  const [draftAutoDispatch, setDraftAutoDispatch] = useState(
    socialAutomation.autoPostOnDispatch
  );
  const [savingAuto, setSavingAuto] = useState(false);
  const [autoSavedNotice, setAutoSavedNotice] = useState(false);
  const [autoError, setAutoError] = useState('');

  const [postingNow, setPostingNow] = useState(false);
  const [postNowNotice, setPostNowNotice] = useState('');
  const [postNowError, setPostNowError] = useState('');

  useEffect(() => {
    setDraftWebhookUrl(socialAutomation.webhookUrl);
    setDraftAutoDispatch(socialAutomation.autoPostOnDispatch);
  }, [socialAutomation]);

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

  const webhookConfigured = isValidSocialWebhookUrl(
    socialAutomation.webhookUrl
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

  const handleSaveAutomation = async () => {
    const trimmed = draftWebhookUrl.trim();
    if (trimmed && !isValidSocialWebhookUrl(trimmed)) {
      setAutoError(
        'Please enter a valid Make.com HTTPS webhook URL (starting with https://).'
      );
      return;
    }
    setSavingAuto(true);
    setAutoError('');
    setAutoSavedNotice(false);
    const next: SocialAutomationSettings = {
      webhookUrl: trimmed,
      autoPostOnDispatch: Boolean(draftAutoDispatch),
    };
    try {
      await saveSocialAutomationSettings(next);
      onSocialAutomationChange(next);
      setAutoSavedNotice(true);
      window.setTimeout(() => setAutoSavedNotice(false), 2600);
    } catch {
      setAutoError('Could not save automation settings. Please try again.');
    } finally {
      setSavingAuto(false);
    }
  };

  const handleAutoPostNow = async () => {
    if (!selectedProduct) return;
    if (!webhookConfigured) {
      setPostNowError(
        'Paste and save your free Make.com Webhook URL above first.'
      );
      return;
    }
    setPostingNow(true);
    setPostNowError('');
    setPostNowNotice('');
    try {
      await sendSocialWebhook({
        webhookUrl: socialAutomation.webhookUrl,
        caption,
        imageUrl: selectedProduct.image,
        postType: postMode,
        productName: selectedProduct.name,
        productId: selectedProduct.id,
        city: postMode === 'shipped' ? city : '',
      });
      setPostNowNotice(
        'Sent to Make.com! Your Facebook Page & Instagram post should publish within ~10 seconds.'
      );
      window.setTimeout(() => setPostNowNotice(''), 6000);
    } catch {
      setPostNowError(
        'Could not reach your Make.com webhook. Check your connection and webhook URL.'
      );
    } finally {
      setPostingNow(false);
    }
  };

  return (
    <div className="mt-5 space-y-6">
      {/* Free Make.com Auto-Posting Setup */}
      <section className="rounded-xl border border-[#E7DDD0] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#9E3E1F]" />
              <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
                Automatic Posting (Make.com — 100% Free in Pakistan)
              </h3>
            </div>
            <p className="mt-0.5 text-[13px] text-[#6D6258]">
              Connect a free Make.com Custom Webhook once to auto-publish directly
              to your Facebook Page &amp; Instagram Business feed (1,000 free
              credits/month ≈ 330 dual posts). Stored privately for admins only.
            </p>
          </div>
          <a
            href="https://www.make.com/en/register"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-[#FAF8F4] px-3.5 py-2 text-[12.5px] font-semibold text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F]"
          >
            <span>Open Make.com</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="make-webhook-url"
              className="block text-[12px] font-medium text-[#5B5047]"
            >
              Make.com Custom Webhook URL
            </label>
            <input
              id="make-webhook-url"
              type="url"
              value={draftWebhookUrl}
              onChange={(e) => {
                setDraftWebhookUrl(e.target.value);
                setAutoError('');
              }}
              placeholder="https://hook.eu2.make.com/xxxxxxxxxxxxxxxxxxxxxxxx"
              className="mt-1 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2 font-mono text-[13px] text-[#261E19] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-lg border border-[#EAE1D5] bg-[#FAF8F4] p-3 text-[13px] text-[#3F352E] cursor-pointer">
            <input
              type="checkbox"
              checked={draftAutoDispatch}
              onChange={(e) => setDraftAutoDispatch(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#9E3E1F]"
            />
            <span>
              <strong className="font-semibold text-[#261E19]">
                Auto-post privacy-safe update when I mark an order Dispatched
              </strong>
              <span className="mt-0.5 block text-[12px] text-[#6D6258]">
                Shares only the product photo &amp; delivery city (e.g., &ldquo;Heading
                to Lahore!&rdquo;). Never sends customer names, phone numbers, emails,
                addresses, or order IDs.
              </span>
            </span>
          </label>

          {autoError && (
            <p className="text-[12.5px] font-medium text-[#9E3E1F]">
              {autoError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={savingAuto}
              onClick={handleSaveAutomation}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E3E1F] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#843218] disabled:opacity-60 cursor-pointer"
            >
              {autoSavedNotice ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Saved Securely</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{savingAuto ? 'Saving...' : 'Save Auto-Post Settings'}</span>
                </>
              )}
            </button>
            <span className="text-[12px] text-[#6D6258]">
              {webhookConfigured
                ? 'Webhook connected — ready to auto-post below.'
                : 'Not connected yet.'}
            </span>
          </div>

          <details className="rounded-lg border border-[#EAE1D5] bg-[#FAF8F4] px-3.5 py-2.5 text-[12.5px] text-[#4F443C]">
            <summary className="cursor-pointer font-semibold text-[#261E19]">
              Quick 3-minute Make.com setup fields
            </summary>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-[1.6]">
              <li>
                In Make.com, click <strong>Create a new scenario</strong> → add{' '}
                <strong>Webhooks → Custom webhook</strong> → copy the generated URL
                and paste it above, then click <strong>Save Auto-Post Settings</strong>.
              </li>
              <li>
                Click <strong>Auto-Post to FB &amp; IG Now</strong> once below so
                Make learns these field names:{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11.5px]">
                  caption
                </code>
                ,{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11.5px]">
                  image_url
                </code>
                ,{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11.5px]">
                  link
                </code>
                ,{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11.5px]">
                  product_name
                </code>
                ,{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11.5px]">
                  city
                </code>
                .
              </li>
              <li>
                Add <strong>Facebook Pages → Create a Post with Photos</strong>{' '}
                (map Photo URL = <code className="font-mono text-[11.5px]">image_url</code>,
                Message = <code className="font-mono text-[11.5px]">caption</code>),
                then add <strong>Instagram for Business → Create a Photo Post</strong>{' '}
                with the same two fields. Turn the scenario <strong>ON</strong>!
              </li>
            </ol>
          </details>
        </div>
      </section>

      {/* Auto-Post & Ready-to-Paste Caption Builder */}
      <section className="rounded-xl border border-[#E7DDD0] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4">
          <div>
            <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
              Facebook &amp; Instagram Post Studio
            </h3>
            <p className="mt-0.5 text-[13px] text-[#6D6258]">
              Publish straight to Facebook &amp; Instagram with one click, or copy
              into Meta Business Suite to schedule ahead.
            </p>
          </div>
          <a
            href="https://business.facebook.com/latest/home"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-[#FAF8F4] px-3.5 py-2 text-[12.5px] font-semibold text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F]"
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
              Ready-to-Post Caption (Facebook &amp; Instagram)
            </label>
            <textarea
              id="meta-caption-output"
              readOnly
              rows={9}
              value={caption}
              className="mt-1 w-full flex-1 rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] p-3.5 text-[13px] leading-[1.6] text-[#261E19] focus:border-[#9E3E1F] focus:outline-none"
            />
            {postNowError && (
              <p className="mt-2 text-[12.5px] font-medium text-[#9E3E1F]">
                {postNowError}
              </p>
            )}
            {postNowNotice && (
              <p className="mt-2 text-[12.5px] font-medium text-[#2F5330]">
                {postNowNotice}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={postingNow}
                onClick={handleAutoPostNow}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E3E1F] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#843218] disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>
                  {postingNow ? 'Sending...' : 'Auto-Post to FB & IG Now'}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void copyText(caption, () => {
                    setCopiedCaption(true);
                    window.setTimeout(() => setCopiedCaption(false), 2000);
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-white px-4 py-2 text-[13px] font-semibold text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] cursor-pointer"
              >
                {copiedCaption ? (
                  <>
                    <Check className="h-4 w-4 text-[#2F5330]" />
                    <span>Caption Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Caption</span>
                  </>
                )}
              </button>
              {selectedProduct && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        buildProductOrderUrl(selectedProduct.id),
                        () => {
                          setCopiedLink('product');
                          window.setTimeout(() => setCopiedLink(null), 2000);
                        }
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DBD0] bg-[#FAF8F4] px-3 py-2 text-[12.5px] font-medium text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] cursor-pointer"
                  >
                    {copiedLink === 'product' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2F5330]" />
                        <span>Copied Product Link</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" />
                        <span>Copy Product Link</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        buildWhatsAppOrderUrl(selectedProduct.name),
                        () => {
                          setCopiedLink('whatsapp');
                          window.setTimeout(() => setCopiedLink(null), 2000);
                        }
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8DEC6] bg-[#EFF6EE] px-3 py-2 text-[12.5px] font-medium text-[#2F5330] transition-colors hover:bg-[#E2EFE0] cursor-pointer"
                  >
                    {copiedLink === 'whatsapp' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied WhatsApp Link</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Copy WhatsApp Link</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
            <p className="mt-2 text-[11.5px] text-[#6D6258]">
              Facebook auto-clicks both links right at the top of the caption. On
              Instagram, paste either copied link into a Story <strong>LINK</strong>{' '}
              sticker.
            </p>
          </div>
        </div>
      </section>

      {/* Meta Commerce Manager Catalog Feed */}
      <section className="rounded-xl border border-[#E7DDD0] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4">
          <div>
            <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
              Meta Commerce Catalog Feed (Free Auto-Sync)
            </h3>
            <p className="mt-0.5 text-[13px] text-[#6D6258]">
              Keeps all {products.length} products ({variantCount} pack sizes)
              synced in Meta Commerce Manager for WhatsApp Catalog &amp; ads.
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
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#261E19] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#3F352E] cursor-pointer"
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
      </section>
    </div>
  );
}
