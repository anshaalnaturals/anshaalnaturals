import { useEffect, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';
import { GUIDES, type GuideArticle } from '../data/guides';
import { formatMoney } from '../data/catalog';
import { computeSalePricePkr } from '../config/sale';
import type { CurrencyCode, Product, ProductVariant, StoreSettings } from '../types';

interface GuideArticlePageProps {
  guide: GuideArticle;
  products: Product[];
  saleSettings: StoreSettings;
  currency: CurrencyCode;
  onNavigate: (path: string) => void;
  onViewProduct: (product: Product) => void;
  onAddToBag: (product: Product, variant: ProductVariant) => void;
}

export function GuideArticlePage({
  guide,
  products,
  saleSettings,
  currency,
  onNavigate,
  onViewProduct,
  onAddToBag,
}: GuideArticlePageProps) {
  const relatedProducts = products.filter((p) =>
    guide.relatedProductIds.includes(p.id)
  );
  const moreGuides = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  useEffect(() => {
    const scriptId = 'guide-article-jsonld';
    document.getElementById(scriptId)?.remove();
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.metaDescription,
      image: `https://anshaalnaturals.com${guide.coverImage}`,
      datePublished: guide.publishedDate,
      dateModified: guide.publishedDate,
      author: {
        '@type': 'Organization',
        name: guide.author,
        url: 'https://anshaalnaturals.com/about',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Anshaal Naturals',
        logo: {
          '@type': 'ImageObject',
          url: 'https://anshaalnaturals.com/images/brand_logo.png',
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `https://anshaalnaturals.com/guides/${guide.slug}`,
      },
    };
    const el = document.createElement('script');
    el.id = scriptId;
    el.type = 'application/ld+json';
    el.textContent = JSON.stringify(schema);
    document.head.appendChild(el);
    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [guide]);

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 md:py-14">
      <nav aria-label="Breadcrumb" className="text-[13px] text-[#7A6F65]">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="transition-colors hover:text-[#9E3E1F]"
        >
          Home
        </a>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <a
          href="/guides"
          onClick={(e) => handleLinkClick(e, '/guides')}
          className="transition-colors hover:text-[#9E3E1F]"
        >
          Kitchen Guides
        </a>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span className="text-[#261E19]">{guide.category}</span>
      </nav>

      <article className="mx-auto mt-7 max-w-[780px]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#7A6F65]">
          <span className="font-semibold text-[#9E3E1F]">{guide.category}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.displayDate}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.readTime}</span>
        </div>

        <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,2.85rem)] font-medium leading-[1.15] text-[#261E19] [text-wrap:balance]">
          {guide.title}
        </h1>

        <p className="mt-4 text-[14px] text-[#665B52]">
          By <strong className="font-semibold text-[#261E19]">{guide.author}</strong>
        </p>

        <div
          className={`mt-7 overflow-hidden rounded-2xl border border-[#E7E0D6] ${
            guide.coverAspect === 'portrait' ? 'bg-[#1A1614]' : 'bg-[#F3ECE2]'
          }`}
        >
          <img
            src={guide.coverImage}
            alt={guide.coverAlt}
            referrerPolicy="no-referrer"
            className={`w-full ${
              guide.coverAspect === 'portrait'
                ? 'mx-auto max-h-[480px] object-contain'
                : 'aspect-[4/3] object-cover'
            }`}
          />
        </div>

        <div className="mt-8 space-y-4 text-[16px] leading-[1.78] text-[#3F352E]">
          {guide.intro.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="mt-9 space-y-9 border-t border-[#E8E0D5] pt-8">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-[clamp(1.35rem,2.4vw,1.7rem)] font-medium leading-[1.25] text-[#261E19]">
                {section.heading}
              </h2>

              <div className="mt-3 space-y-3.5 text-[15.5px] leading-[1.76] text-[#4A3F37]">
                {section.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-[1.68] text-[#4A3F37]">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}

              {section.tip && (
                <div className="mt-5 rounded-xl border border-[#E7DDD0] bg-[#F3ECE2] px-5 py-4 text-[14.5px] leading-[1.65] text-[#3F352E]">
                  <span className="font-semibold text-[#9E3E1F]">Kitchen Tip: </span>
                  {section.tip}
                </div>
              )}
            </section>
          ))}
        </div>

        {guide.faqs.length > 0 && (
          <section className="mt-12 border-t border-[#E8E0D5] pt-9">
            <h2 className="font-serif text-[26px] font-medium text-[#261E19]">
              Frequently Asked Questions
            </h2>
            <div className="mt-5 divide-y divide-[#E8E0D5] border-y border-[#E8E0D5]">
              {guide.faqs.map((faq) => (
                <div key={faq.question} className="py-5">
                  <h3 className="text-[15.5px] font-semibold text-[#261E19]">
                    {faq.question}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.68] text-[#564B43]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {relatedProducts.length > 0 && (
          <section className="mt-12 rounded-2xl border border-[#E7E0D6] bg-white p-6 sm:p-7">
            <p className="text-[12px] font-semibold text-[#9E3E1F]">
              From Our Kitchen Store
            </p>
            <h2 className="mt-1 font-serif text-[22px] font-medium text-[#261E19]">
              Featured in this guide
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {relatedProducts.map((product) => {
                const defaultVariant = product.variants[0];
                const finalPrice = computeSalePricePkr(
                  defaultVariant.pricePkr,
                  saleSettings
                );
                const outOfStock = product.inStock === false;
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-4 rounded-xl border border-[#ECE4D9] bg-[#FAF8F4] p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => onViewProduct(product)}
                      className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#1A1614] cursor-pointer"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onViewProduct(product)}
                        className="block truncate text-left text-[14px] font-semibold text-[#261E19] hover:text-[#9E3E1F] cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <p className="mt-0.5 text-[12.5px] tabular-nums text-[#665B52]">
                        {defaultVariant.label} · {formatMoney(finalPrice, currency)}
                      </p>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => onAddToBag(product, defaultVariant)}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#9E3E1F] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#843218] disabled:cursor-not-allowed disabled:bg-[#B8ACA0] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{outOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="mt-10 flex items-center justify-between border-t border-[#E8E0D5] pt-6">
          <a
            href="/guides"
            onClick={(e) => handleLinkClick(e, '/guides')}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#261E19] transition-colors hover:text-[#9E3E1F]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Kitchen Guides</span>
          </a>
          <a
            href="/#shop"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#9E3E1F] transition-colors hover:text-[#261E19]"
          >
            <span>Shop pure spices</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </article>

      <section className="mx-auto mt-16 max-w-[1280px] border-t border-[#E8E0D5] pt-12">
        <h2 className="font-serif text-[26px] font-medium text-[#261E19]">
          More from Anshaal Naturals Journal
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-7 md:grid-cols-3">
          {moreGuides.map((item) => (
            <a
              key={item.slug}
              href={`/guides/${item.slug}`}
              onClick={(e) => handleLinkClick(e, `/guides/${item.slug}`)}
              className="group flex flex-col border-b border-[#E8E0D5] pb-5 md:border-b-0 md:pb-0"
            >
              <p className="text-[12px] text-[#7A6F65]">
                <span className="font-medium text-[#9E3E1F]">{item.category}</span>
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <span>{item.readTime}</span>
              </p>
              <h3 className="mt-1.5 font-serif text-[19px] font-medium leading-[1.3] text-[#261E19] transition-colors group-hover:text-[#9E3E1F]">
                {item.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#5B5047]">
                {item.excerpt}
              </p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
