import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageSquarePlus, Star, X } from 'lucide-react';
import { PRODUCTS, TESTIMONIALS } from '../data/catalog';

interface ReviewItem {
  id: string;
  rating: number;
  dateLabel: string;
  quote: string;
  author: string;
  location: string;
  productNote: string;
}

const REVIEWS_STORAGE_KEY = 'anshaal_customer_reviews_v1';

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= rating
              ? 'fill-[#C88B2E] text-[#C88B2E]'
              : 'fill-transparent text-[#D6CBBF]'
          }`}
        />
      ))}
    </div>
  );
}

export function CustomerReviewsSection() {
  const [customReviews, setCustomReviews] = useState<ReviewItem[]>(() => {
    try {
      const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [formOpen, setFormOpen] = useState(false);
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [productNote, setProductNote] = useState(PRODUCTS[0]?.name ?? 'Himalayan Pink Salt');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(customReviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [customReviews]);

  const allReviews: ReviewItem[] = [...customReviews, ...TESTIMONIALS];
  const averageRating =
    allReviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, allReviews.length);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !quote.trim()) return;
    const formattedQuote = quote.trim().startsWith('“')
      ? quote.trim()
      : `“${quote.trim()}”`;
    const newReview: ReviewItem = {
      id: `user-${Date.now()}`,
      rating,
      dateLabel: new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      quote: formattedQuote,
      author: author.trim(),
      location: location.trim() || 'Pakistan',
      productNote,
    };
    setCustomReviews((prev) => [newReview, ...prev]);
    setAuthor('');
    setLocation('');
    setRating(5);
    setQuote('');
    setFormOpen(false);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 3500);
  };

  return (
    <section
      id="reviews"
      aria-label="Our customers' Google reviews"
      className="border-t border-[#EAE1D5] bg-[#FAF8F4] py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        {/* Section header */}
        <div className="flex flex-col gap-5 border-b border-[#E8E0D5] pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#9E3E1F]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 shrink-0"
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Verified Google Reviews</span>
            </p>
            <h2 className="mt-1.5 font-serif text-[clamp(1.85rem,3vw,2.45rem)] font-medium leading-[1.15] text-[#261E19]">
              Our customers&apos; Google reviews
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[13.5px] text-[#5B5047]">
              <StarRow rating={Math.round(averageRating)} size="md" />
              <span className="font-semibold tabular-nums text-[#261E19]">
                {averageRating.toFixed(1)} out of 5
              </span>
              <span aria-hidden="true" className="text-[#C4B7A8]">
                ·
              </span>
              <span className="tabular-nums">
                Based on {allReviews.length} Google reviews
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFormOpen((prev) => !prev)}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#D8CCBC] bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#261E19] transition-colors hover:border-[#9E3E1F] hover:text-[#9E3E1F] md:self-auto cursor-pointer"
          >
            {formOpen ? (
              <>
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <MessageSquarePlus className="h-4 w-4" />
                <span>Write a Review</span>
              </>
            )}
          </button>
        </div>

        {submittedNotice && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#C8DEC6] bg-[#EFF6EE] px-4 py-3 text-[13.5px] font-medium text-[#2F5330]">
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
            <span>Thank you! Your review has been added below.</span>
          </div>
        )}

        {/* Inline Write a Review form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border border-[#E7DDD0] bg-white p-6 shadow-[0_14px_34px_-22px_rgba(38,30,25,0.16)] sm:p-7"
          >
            <h3 className="font-serif text-[20px] font-medium text-[#261E19]">
              Share your experience with Anshaal Naturals
            </h3>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="rev-name"
                  className="block text-[12.5px] font-medium text-[#261E19]"
                >
                  Your Name
                </label>
                <input
                  id="rev-name"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Nadia Ahmed"
                  className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-location"
                  className="block text-[12.5px] font-medium text-[#261E19]"
                >
                  City / Country
                </label>
                <input
                  id="rev-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Rawalpindi, Pakistan"
                  className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-product"
                  className="block text-[12.5px] font-medium text-[#261E19]"
                >
                  Product Purchased
                </label>
                <select
                  id="rev-product"
                  value={productNote}
                  onChange={(e) => setProductNote(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3 py-2.5 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
                >
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <span className="block text-[12.5px] font-medium text-[#261E19]">
                Your Rating
              </span>
              <div className="mt-1.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} stars`}
                    className="rounded p-1 transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= rating
                          ? 'fill-[#C88B2E] text-[#C88B2E]'
                          : 'fill-transparent text-[#CFC3B5]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="rev-text"
                className="block text-[12.5px] font-medium text-[#261E19]"
              >
                Your Review
              </label>
              <textarea
                id="rev-text"
                required
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Tell others about the aroma, freshness, packaging, or delivery..."
                className="mt-1.5 w-full rounded-lg border border-[#DFD6CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[13.5px] focus:border-[#9E3E1F] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-[#9E3E1F] px-6 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          </form>
        )}

        {/* Single-row moving news-style reviews marquee */}
        <div className="relative mt-8 overflow-hidden">
          {/* Soft edge fade masks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#FAF8F4] to-transparent sm:w-16"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#FAF8F4] to-transparent sm:w-16"
          />

          <div
            className="animate-reviews-marquee py-1"
            role="region"
            aria-label="Scrolling customer Google reviews"
          >
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex shrink-0 items-stretch gap-5 pr-5"
              >
                {allReviews.map((review) => (
                  <figure
                    key={`${dup}-${review.id}`}
                    className="flex w-[320px] shrink-0 flex-col justify-between rounded-xl border border-[#E7DDD0] bg-white p-5 shadow-[0_10px_26px_-22px_rgba(38,30,25,0.16)] transition-colors duration-200 hover:border-[#9E3E1F]/50 sm:w-[360px]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <StarRow rating={review.rating} />
                        <span className="truncate text-[11px] text-[#84786E]">
                          {review.dateLabel}
                        </span>
                      </div>

                      <blockquote className="mt-3 line-clamp-4 font-serif text-[14.5px] leading-[1.55] text-[#261E19]">
                        {review.quote}
                      </blockquote>
                    </div>

                    <figcaption className="mt-4 border-t border-[#F0E9DF] pt-3 text-[12px] leading-snug">
                      <span className="font-semibold text-[#261E19]">
                        {review.author}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-[#B8AA9B]">
                        ·
                      </span>
                      <span className="text-[#6B6057]">{review.location}</span>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-[#9E3E1F]">
                        {review.productNote}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
