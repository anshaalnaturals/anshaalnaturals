import { ArrowRight } from 'lucide-react';
import { GUIDES, type GuideArticle } from '../data/guides';

interface GuidesSectionProps {
  onNavigate: (path: string) => void;
}

function GuideCover({ guide }: { guide: GuideArticle }) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-[#E7E0D6] ${
        guide.coverAspect === 'portrait' ? 'bg-[#1A1614]' : 'bg-[#F3ECE2]'
      }`}
    >
      <img
        src={guide.coverImage}
        alt={guide.coverAlt}
        referrerPolicy="no-referrer"
        loading="lazy"
        className={`aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03] ${
          guide.coverAspect === 'portrait' ? 'object-contain' : 'object-cover'
        }`}
      />
    </div>
  );
}

export function GuidesSection({ onNavigate }: GuidesSectionProps) {
  const featured = GUIDES.slice(0, 3);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <section
      id="guides"
      className="border-t border-[#EAE1D5] bg-[#FAF8F4] py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col gap-4 border-b border-[#E8E0D5] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12.5px] font-semibold text-[#9E3E1F]">
              Kitchen Guides &amp; Purity Journal
            </p>
            <h2 className="mt-1.5 font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-[1.15] text-[#261E19] [text-wrap:balance]">
              Practical guides for purer cooking &amp; spice care
            </h2>
          </div>

          <a
            href="/guides"
            onClick={(e) => handleLinkClick(e, '/guides')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b border-[#9E3E1F]/50 pb-0.5 text-[14px] font-semibold text-[#9E3E1F] transition-colors hover:border-[#261E19] hover:text-[#261E19]"
          >
            <span>Browse all {GUIDES.length} guides</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {featured.map((guide) => (
            <article key={guide.slug} className="group flex flex-col">
              <a
                href={`/guides/${guide.slug}`}
                onClick={(e) => handleLinkClick(e, `/guides/${guide.slug}`)}
                className="flex h-full flex-col"
              >
                <GuideCover guide={guide} />

                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#7A6F65]">
                  <span className="font-medium text-[#9E3E1F]">{guide.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.displayDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.readTime}</span>
                </div>

                <h3 className="mt-2 font-serif text-[20px] font-medium leading-[1.28] text-[#261E19] transition-colors group-hover:text-[#9E3E1F]">
                  {guide.title}
                </h3>

                <p className="mt-2 text-[14px] leading-[1.6] text-[#5B5047]">
                  {guide.excerpt}
                </p>

                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[13.5px] font-semibold text-[#261E19] transition-colors group-hover:text-[#9E3E1F]">
                  <span>Read guide</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
