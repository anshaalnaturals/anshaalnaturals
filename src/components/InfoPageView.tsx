import { useEffect, useState, type FormEvent, type MouseEvent } from 'react';
import { ArrowLeft, CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import {
  SUPPORT_EMAIL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/catalog';
import { INFO_PAGES, INFO_PAGE_LIST, type InfoPageId } from '../data/policies';
import { sendContactEmailNotification } from '../config/notifications';

interface InfoPageViewProps {
  pageId: InfoPageId;
  onNavigate: (path: string) => void;
}

export function InfoPageView({ pageId, onNavigate }: InfoPageViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');

  useEffect(() => {
    setSent(false);
    setSendError('');
  }, [pageId]);

  const meta = INFO_PAGES[pageId];

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedEmail = email.trim();
    const cleanedMessage = message.trim();
    if (!cleanedName || !cleanedEmail || !cleanedMessage) return;
    setSendError('');
    void sendContactEmailNotification({
      name: cleanedName,
      email: cleanedEmail,
      message: cleanedMessage,
    }).then((result) => {
      if (!result.ok) {
        setSendError(result.error || 'Could not send email alert.');
      }
    });
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 md:py-14">
      <nav aria-label="Breadcrumb" className="text-[13px] text-[#7A6F65]">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="inline-flex items-center gap-1.5 font-medium text-[#5B5047] transition-colors hover:text-[#9E3E1F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Home</span>
        </a>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span className="text-[#261E19]">{meta.title}</span>
      </nav>

      <div className="mt-7 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Sidebar links to all real policy & company pages */}
        <aside className="lg:col-span-3">
          <div className="border-t border-[#E8E0D5] pt-4">
            <p className="text-[12px] font-semibold text-[#7A6F65]">
              Company &amp; Policies
            </p>
            <nav aria-label="Policy pages" className="mt-3 flex flex-col gap-1">
              {INFO_PAGE_LIST.map((item) => {
                const active = item.id === pageId;
                return (
                  <a
                    key={item.id}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`rounded-lg px-3 py-2 text-[14px] transition-colors ${
                      active
                        ? 'bg-[#F3ECE2] font-semibold text-[#9E3E1F]'
                        : 'text-[#4E433B] hover:bg-[#F3ECE2]/60 hover:text-[#261E19]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a
                href="/guides"
                onClick={(e) => handleLinkClick(e, '/guides')}
                className="rounded-lg px-3 py-2 text-[14px] text-[#4E433B] transition-colors hover:bg-[#F3ECE2]/60 hover:text-[#261E19]"
              >
                Kitchen Guides
              </a>
            </nav>
          </div>
        </aside>

        {/* Main page article */}
        <article className="max-w-[740px] lg:col-span-9">
          <p className="text-[12.5px] font-semibold text-[#9E3E1F]">{meta.kicker}</p>
          <h1 className="mt-1.5 font-serif text-[clamp(2rem,3.6vw,2.75rem)] font-medium leading-[1.15] text-[#261E19]">
            {meta.title}
          </h1>

          <div className="mt-6 space-y-5 border-t border-[#E7DDD0] pt-6 text-[15.5px] leading-[1.76] text-[#4A3F37]">
            {pageId === 'refunds' && (
              <>
                <p>
                  At <strong>Anshaal Naturals</strong>, every pouch of spice, Himalayan
                  pink salt, and mineral bath salt is freshly inspected and heat-sealed
                  before dispatch. If something arrives damaged, incorrect, or below your
                  expectations, we will make it right.
                </p>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  1. Eligibility for Returns &amp; Replacements
                </h2>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    Unopened, sealed pouches in their original condition may be returned
                    or exchanged within <strong>7 days of delivery</strong> (Pakistan) or{' '}
                    <strong>14 days</strong> for international orders.
                  </li>
                  <li>
                    Damaged, torn, or wrong items should be reported within{' '}
                    <strong>48 hours</strong> of receiving your parcel with a quick photo
                    on WhatsApp ({WHATSAPP_DISPLAY}) or email ({SUPPORT_EMAIL}).
                  </li>
                  <li>
                    Because spices and salts are food-grade consumables, opened pouches
                    cannot be returned unless there is a verified quality or packaging
                    defect.
                  </li>
                </ul>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  2. How to Start a Return or Exchange
                </h2>
                <p>
                  Send your order ID (for example, <code>AN-2026-1042</code>) and a brief
                  note to{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-medium text-[#9E3E1F] underline underline-offset-2"
                  >
                    {SUPPORT_EMAIL}
                  </a>{' '}
                  or WhatsApp <strong>{WHATSAPP_DISPLAY}</strong>. Our team confirms
                  eligibility within 24 business hours.
                </p>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  3. Refund Timeline &amp; Method
                </h2>
                <p>
                  Approved refunds are issued within <strong>3–5 business days</strong>{' '}
                  via Bank Transfer / Raast, or fulfilled immediately as a free
                  replacement shipment.
                </p>
              </>
            )}

            {pageId === 'privacy' && (
              <>
                <p className="text-[13px] text-[#7A6F65]">
                  Last updated: December 30, 2026
                </p>
                <p>
                  <strong>Anshaal Naturals</strong> respects your privacy and handles your
                  personal information transparently. This Privacy Policy explains what
                  information we collect on <strong>anshaalnaturals.com</strong>, how we
                  use it, and how third-party advertising services such as Google AdSense
                  operate on this website.
                </p>

                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  1. Information We Collect
                </h2>
                <p>
                  When you place an order, subscribe to our newsletter, or contact us, we
                  may collect your name, phone or WhatsApp number, email address,
                  shipping address, and selected payment method. We do not collect or
                  store bank passwords or payment card numbers.
                </p>

                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  2. How We Use Your Information
                </h2>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    To prepare orders, issue courier airway bills, and provide tracking
                    updates.
                  </li>
                  <li>
                    To answer customer care questions via WhatsApp or email.
                  </li>
                  <li>
                    To send seasonal harvest announcements only if you subscribe to our
                    newsletter (you may unsubscribe anytime by emailing{' '}
                    {SUPPORT_EMAIL}).
                  </li>
                  <li>
                    To prevent fraudulent orders and improve website performance and
                    guides.
                  </li>
                </ul>

                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  3. Cookies &amp; Local Browser Storage
                </h2>
                <p>
                  We use standard browser storage to remember your shopping bag, currency
                  selection, and account order view. You can clear or disable cookies at
                  any time inside your browser settings.
                </p>

                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  4. Google AdSense &amp; Third-Party Advertising Disclosure
                </h2>
                <p>
                  This website uses <strong>Google AdSense</strong>, a third-party
                  advertising service provided by Google LLC. Third-party vendors,
                  including Google, use cookies (such as the DoubleClick advertising
                  cookie) to serve ads based on your prior visits to this website or
                  other websites on the internet.
                </p>
                <p>
                  Google’s use of advertising cookies enables Google and its partners to
                  serve relevant ads to visitors based on their visits to{' '}
                  <strong>anshaalnaturals.com</strong> and/or other sites across the web.
                </p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    You may opt out of personalized advertising by visiting{' '}
                    <a
                      href="https://myadcenter.google.com/"
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#9E3E1F] underline underline-offset-2"
                    >
                      Google Ad Settings (My Ad Center)
                    </a>
                    .
                  </li>
                  <li>
                    You can also opt out of some third-party vendors’ uses of cookies for
                    personalized advertising at{' '}
                    <a
                      href="https://www.aboutads.info/choices/"
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#9E3E1F] underline underline-offset-2"
                    >
                      www.aboutads.info/choices
                    </a>
                    .
                  </li>
                  <li>
                    For more details on how Google manages data in ad products, please
                    review{' '}
                    <a
                      href="https://policies.google.com/technologies/ads"
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#9E3E1F] underline underline-offset-2"
                    >
                      Google’s Advertising Privacy Policy
                    </a>
                    .
                  </li>
                </ul>

                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  5. Courier Partners &amp; Data Sharing
                </h2>
                <p>
                  We never sell customer lists. Order delivery details are shared solely
                  with fulfillment couriers (TCS, Leopards Express, DHL Express, or
                  FedEx) and transactional notification services required to deliver your
                  parcel and send order confirmations.
                </p>

                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  6. Your Rights &amp; Children’s Privacy
                </h2>
                <p>
                  This site is not directed toward children under 13, and we do not
                  knowingly collect personal data from children. You may request access
                  to, correction of, or deletion of your order contact data at any time
                  by emailing{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-medium text-[#9E3E1F] underline underline-offset-2"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </p>
              </>
            )}

            {pageId === 'terms' && (
              <>
                <p className="text-[13px] text-[#7A6F65]">
                  Last updated: December 30, 2026
                </p>
                <p>
                  By browsing, reading guides, or placing an order on{' '}
                  <strong>anshaalnaturals.com</strong>, you agree to the following terms
                  and conditions.
                </p>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  1. Pricing &amp; Launch Promotions
                </h2>
                <p>
                  All prices are calculated from PKR base rates and may be viewed in PKR,
                  USD, GBP, AED, EUR, or CAD for convenience. Promotional offers apply
                  automatically while active and cannot be combined unless explicitly
                  stated.
                </p>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  2. Shipping &amp; Delivery
                </h2>
                <p>
                  Pakistan orders ship via TCS or Leopards Express (2–4 business days;
                  free delivery on orders over PKR 1,000). International parcels ship via
                  DHL Express or FedEx (4–12 business days depending on destination). Any
                  import duties or customs taxes charged by the destination country are
                  the responsibility of the recipient.
                </p>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  3. Payments &amp; Product Authenticity
                </h2>
                <p>
                  We accept Cash on Delivery (COD, Pakistan only) and direct Bank
                  Transfer / IBAN / Raast. Because all spices and mineral salts are
                  natural agricultural and geological goods, gentle seasonal variations
                  in hue or crystal shade reflect genuine purity without dyes.
                </p>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  4. Educational Kitchen Content
                </h2>
                <p>
                  Articles published inside our Kitchen Guides are provided for general
                  culinary, storage, and educational purposes only and do not constitute
                  medical or nutritional diagnosis.
                </p>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  5. Intellectual Property
                </h2>
                <p>
                  All original photographs, product names, guides, and branding on this
                  site belong to Anshaal Naturals and may not be copied or republished
                  without permission.
                </p>
              </>
            )}

            {pageId === 'about' && (
              <>
                <p>
                  <strong>Anshaal Naturals</strong> was founded in Punjab, Pakistan with
                  one straightforward mission: delivering pure, homemade-quality spices
                  and authentic Khewra Himalayan pink salt without fillers, husk bulk,
                  anti-caking agents, or artificial food colors.
                </p>
                <p>
                  Every batch of turmeric (haldi), red chilli (lal mirch), coriander
                  (dhaniya), Kasuri methi, cumin (zeera), black pepper, and royal garam
                  masala is hand-cleaned, sun-dried, and stone-milled in cool weekly
                  micro-batches so volatile aromatic oils stay intact from farm to table.
                </p>
                <div className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    { stat: '100%', label: 'Pure & Single-Origin' },
                    { stat: '45+', label: 'Countries Shipped' },
                    { stat: 'Zero', label: 'Fillers or Food Dyes' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[#E7E0D6] bg-white p-5 text-center"
                    >
                      <p className="font-serif text-[28px] font-semibold tabular-nums text-[#9E3E1F]">
                        {item.stat}
                      </p>
                      <p className="mt-1 text-[13px] text-[#665B52]">{item.label}</p>
                    </div>
                  ))}
                </div>
                <h2 className="pt-2 font-serif text-[22px] font-medium text-[#261E19]">
                  How We Source &amp; Pack
                </h2>
                <p>
                  Our Himalayan pink salt and coarse mineral bath salt come directly from
                  authentic Khewra Salt Range deposits, while our Kasuri methi and Kasur
                  turmeric are selected directly from regional growers across Punjab.
                  Every pouch is heat-sealed inside matte light-blocking aroma-lock bags
                  to protect color and fragrance across domestic and worldwide shipping.
                </p>
                <p>
                  Alongside our storefront, we publish honest{' '}
                  <a
                    href="/guides"
                    onClick={(e) => handleLinkClick(e, '/guides')}
                    className="font-medium text-[#9E3E1F] underline underline-offset-2"
                  >
                    Kitchen Guides &amp; Purity Tests
                  </a>{' '}
                  to help families recognize genuine spices, store them properly, and
                  bring home traditional flavor every day.
                </p>
              </>
            )}

            {pageId === 'contact' && (
              <>
                <p>
                  Have a question about an order, bulk spice supply, international
                  delivery, or a kitchen guide? Reach us directly—we reply promptly seven
                  days a week.
                </p>
                <div className="my-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col rounded-xl border border-[#E7E0D6] bg-white p-4 transition-colors hover:border-[#9E3E1F]"
                  >
                    <MessageCircle className="h-4.5 w-4.5 text-[#3C623D]" />
                    <p className="mt-2 text-[12px] text-[#7A6F65]">WhatsApp</p>
                    <p className="text-[14px] font-semibold text-[#261E19]">
                      {WHATSAPP_DISPLAY}
                    </p>
                  </a>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="flex flex-col rounded-xl border border-[#E7E0D6] bg-white p-4 transition-colors hover:border-[#9E3E1F]"
                  >
                    <Mail className="h-4.5 w-4.5 text-[#9E3E1F]" />
                    <p className="mt-2 text-[12px] text-[#7A6F65]">Email</p>
                    <p className="truncate text-[13.5px] font-semibold text-[#261E19]">
                      {SUPPORT_EMAIL}
                    </p>
                  </a>
                  <div className="flex flex-col rounded-xl border border-[#E7E0D6] bg-white p-4">
                    <MapPin className="h-4.5 w-4.5 text-[#9E3E1F]" />
                    <p className="mt-2 text-[12px] text-[#7A6F65]">Dispatch Hub</p>
                    <p className="text-[14px] font-semibold text-[#261E19]">
                      Punjab, Pakistan
                    </p>
                  </div>
                </div>

                {sent ? (
                  sendError ? (
                    <div className="rounded-xl border border-[#EAD5C2] bg-[#FCF3EA] p-4 text-[14px] text-[#7A3F1A]">
                      Your message could not be emailed automatically ({sendError}).
                      Please reach us directly on WhatsApp at{' '}
                      <strong>{WHATSAPP_DISPLAY}</strong> or email{' '}
                      <strong>{SUPPORT_EMAIL}</strong>.
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 rounded-xl border border-[#C8DEC6] bg-[#EFF6EE] p-4 text-[14px] font-medium text-[#2F5330]">
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      <span>
                        Message received! For fastest replies on orders, you can also
                        chat with us on WhatsApp at {WHATSAPP_DISPLAY}.
                      </span>
                    </div>
                  )
                ) : (
                  <form
                    onSubmit={handleContactSubmit}
                    className="space-y-3.5 rounded-2xl border border-[#E7E0D6] bg-white p-6"
                  >
                    <h2 className="font-serif text-[21px] font-medium text-[#261E19]">
                      Send us a message
                    </h2>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                      />
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email"
                        className="rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help you with your order or bulk inquiry?"
                      className="w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[14px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#9E3E1F] px-6 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
                    >
                      Send Message
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}
