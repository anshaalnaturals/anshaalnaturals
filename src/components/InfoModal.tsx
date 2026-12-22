import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, X } from 'lucide-react';
import {
  SUPPORT_EMAIL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/catalog';
import { sendContactEmailNotification } from '../config/notifications';

export type InfoPageId = 'refunds' | 'privacy' | 'terms' | 'about' | 'contact';

interface InfoModalProps {
  page: InfoPageId | null;
  onClose: () => void;
}

const PAGE_TITLES: Record<InfoPageId, { kicker: string; title: string }> = {
  refunds: { kicker: 'Customer Guarantee', title: 'Refund and Returns Policy' },
  privacy: { kicker: 'Your Data & Security', title: 'Privacy Policy' },
  terms: { kicker: 'Store Terms', title: 'Terms & Conditions' },
  about: { kicker: 'Our Heritage', title: 'About Us' },
  contact: { kicker: 'We Are Here to Help', title: 'Contact Us' },
};

export function InfoModal({ page, onClose }: InfoModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');

  useEffect(() => {
    setSent(false);
    setSendError('');
  }, [page]);

  useEffect(() => {
    if (!page) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [page, onClose]);

  if (!page) return null;

  const meta = PAGE_TITLES[page];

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-[680px] overflow-y-auto rounded-2xl border border-[#E7E0D6] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${meta.title}`}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#564B43] transition-colors hover:bg-[#F3ECE2] hover:text-[#261E19] cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <p className="text-[12.5px] font-semibold text-[#9E3E1F]">{meta.kicker}</p>
        <h2 className="mt-1 font-serif text-[28px] font-medium leading-tight text-[#261E19]">
          {meta.title}
        </h2>

        <div className="mt-5 space-y-4 border-t border-[#E7DDD0] pt-5 text-[14.5px] leading-[1.68] text-[#4E433B]">
          {page === 'refunds' && (
            <>
              <p>
                At <strong>Anshaal Naturals</strong>, every pouch of spice, Himalayan
                pink salt, and mineral bath salt is freshly inspected and heat-sealed
                before dispatch. If something arrives damaged, incorrect, or below your
                expectations, we will make it right.
              </p>
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                1. Eligibility for Returns &amp; Replacements
              </h3>
              <ul className="list-disc space-y-1.5 pl-5">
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
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                2. Refund Timeline &amp; Method
              </h3>
              <p>
                Approved refunds are issued within <strong>3–5 business days</strong>{' '}
                via your original payment method—Bank Transfer, PAYFAST, or store
                credit/free replacement shipment.
              </p>
            </>
          )}

          {page === 'privacy' && (
            <>
              <p>
                <strong>Anshaal Naturals</strong> respects your privacy. We collect only
                the information required to prepare, pack, deliver, and support your
                order.
              </p>
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                1. Information We Collect
              </h3>
              <p>
                When you place an order or contact us, we may collect your name, phone
                or WhatsApp number, email address, shipping address, and selected
                payment method. We do not store full card numbers or banking passwords.
              </p>
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                2. How We Use Your Information
              </h3>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>To process orders, print courier airway bills, and share tracking.</li>
                <li>To respond to customer support questions via WhatsApp or email.</li>
                <li>
                  To send seasonal harvest updates only if you explicitly subscribe to
                  our newsletter (unsubscribe anytime).
                </li>
              </ul>
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                3. Cookies &amp; Third-Party Services
              </h3>
              <p>
                We use local browser storage to remember your shopping bag and selected
                currency. Third-party services such as courier partners (TCS, Leopards,
                DHL), payment gateways (PAYFAST),
                and advertising providers (Google AdSense) operate under their own
                privacy policies.
              </p>
            </>
          )}

          {page === 'terms' && (
            <>
              <p>
                By browsing or ordering from <strong>Anshaal Naturals</strong>, you
                agree to the following simple terms and conditions.
              </p>
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                1. Pricing &amp; Launch Promotions
              </h3>
              <p>
                All prices are calculated from PKR base rates and may be viewed in PKR,
                USD, GBP, AED, EUR, or CAD for convenience. Promotional offers such as
                our 50% off Grand Launch Sale apply automatically while active and
                cannot be combined with other offers unless stated.
              </p>
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                2. Shipping &amp; Delivery
              </h3>
              <p>
                Pakistan orders ship via TCS or Leopards Express (2–4 business days;
                free delivery on orders over PKR 1,000). International parcels ship via
                DHL Express or FedEx (4–12 business days depending on destination).
                Import duties or customs taxes, if charged by the destination country,
                are the responsibility of the recipient.
              </p>
              <h3 className="pt-2 font-serif text-[18px] font-medium text-[#261E19]">
                3. Payments &amp; Product Authenticity
              </h3>
              <p>
                We accept Cash on Delivery (COD, Pakistan only), direct Bank Transfer /
                IBAN, and PAYFAST (Pay via Debit/Credit/Wallet/Bank Account · Visa,
                Mastercard, UnionPay). All products are natural agricultural goods, so
                slight seasonal variations in color or aroma reflect genuine purity
                without dyes.
              </p>
            </>
          )}

          {page === 'about' && (
            <>
              <p>
                <strong>Anshaal Naturals</strong> was founded with one honest mission:
                bringing pure, homemade-quality spices and authentic Khewra Himalayan
                pink salt straight from trusted Punjab farms and salt mines to family
                kitchens across Pakistan and over 45 countries.
              </p>
              <p>
                Every batch of turmeric (haldi), red chilli (lal mirch), coriander
                (dhaniya), Kasuri methi, cumin (zeera), black pepper, and royal garam
                masala is hand-cleaned, sun-dried, and stone-milled in cool weekly
                micro-batches—free from starch fillers, husk bulk, anti-caking agents,
                and artificial colors.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { stat: '100%', label: 'Pure & Single-Origin' },
                  { stat: '45+', label: 'Countries Shipped' },
                  { stat: 'Zero', label: 'Fillers or Food Dyes' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#E7E0D6] bg-white p-4 text-center"
                  >
                    <p className="font-serif text-[24px] font-semibold text-[#9E3E1F]">
                      {item.stat}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#665B52]">{item.label}</p>
                  </div>
                ))}
              </div>
              <p>
                Sealed in our signature matte light-blocking aroma-lock pouches, every
                shipment arrives fresh from our Punjab packing hub to Lahore, Karachi,
                Islamabad, Dubai, London, Toronto, and beyond.
              </p>
            </>
          )}

          {page === 'contact' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col rounded-xl border border-[#E7E0D6] bg-white p-4 transition-colors hover:border-[#9E3E1F]"
                >
                  <MessageCircle className="h-4.5 w-4.5 text-[#3C623D]" />
                  <p className="mt-2 text-[12px] text-[#7A6F65]">WhatsApp</p>
                  <p className="text-[13.5px] font-semibold text-[#261E19]">
                    {WHATSAPP_DISPLAY}
                  </p>
                </a>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="flex flex-col rounded-xl border border-[#E7E0D6] bg-white p-4 transition-colors hover:border-[#9E3E1F]"
                >
                  <Mail className="h-4.5 w-4.5 text-[#9E3E1F]" />
                  <p className="mt-2 text-[12px] text-[#7A6F65]">Email</p>
                  <p className="truncate text-[13px] font-semibold text-[#261E19]">
                    {SUPPORT_EMAIL}
                  </p>
                </a>
                <div className="flex flex-col rounded-xl border border-[#E7E0D6] bg-white p-4">
                  <MapPin className="h-4.5 w-4.5 text-[#9E3E1F]" />
                  <p className="mt-2 text-[12px] text-[#7A6F65]">Dispatch Hub</p>
                  <p className="text-[13.5px] font-semibold text-[#261E19]">
                    Punjab, Pakistan
                  </p>
                </div>
              </div>

              {sent ? (
                sendError ? (
                  <div className="rounded-xl border border-[#EAD5C2] bg-[#FCF3EA] p-4 text-[13.5px] text-[#7A3F1A]">
                    Your message could not be emailed automatically ({sendError}). Please
                    reach us directly on WhatsApp at <strong>{WHATSAPP_DISPLAY}</strong>{' '}
                    or email <strong>{SUPPORT_EMAIL}</strong>.
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#C8DEC6] bg-[#EFF6EE] p-4 text-[14px] font-medium text-[#2F5330]">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>
                      Message received! For fastest replies on orders, you can also chat
                      with us on WhatsApp at {WHATSAPP_DISPLAY}.
                    </span>
                  </div>
                )
              ) : (
                <form
                  onSubmit={handleContactSubmit}
                  className="space-y-3 rounded-xl border border-[#E7E0D6] bg-white p-5"
                >
                  <h3 className="font-serif text-[18px] font-medium text-[#261E19]">
                    Send us a message
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                    />
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email"
                      className="rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help you with your order or bulk inquiry?"
                    className="w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
