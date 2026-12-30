import { useState, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  GUIDES,
  GUIDE_CATEGORIES,
  type GuideArticle,
  type GuideCategory,
} from '../data/guides';

interface GuideIndexPageProps {
  onNavigate: (path: string) => void;
}

function ArticleCardImage({ guide }: { guide: GuideArticle }) {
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
        className={`aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03] ${
          guide.coverAspect === 'portrait' ? 'object-contain' : 'object-cover'
        }`}
      />
    </div>
  );
}

export function GuideIndexPage({ onNavigate }: GuideIndexPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'All Guides' | GuideCategory
  >('All Guides');

  const visibleGuides =
    selectedCategory === 'All Guides'
      ? GUIDES
      : GUIDES.filter((g) => g.category === selectedCategory);

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 md:py-16">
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
        <span className="text-[#261E19]">Kitchen Guides</span>
      </nav>

      <header className="mt-6 max-w-[720px] border-b border-[#E8E0D5] pb-8">
        <p className="text-[12.5px] font-semibold text-[#9E3E1F]">
          Anshaal Naturals Journal
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.12] text-[#261E19] [text-wrap:balance]">
          Kitchen Guides, Purity Tests &amp; Spice Craft
        </h1>
        <p className="mt-3 text-[15.5px] leading-[1.68] text-[#564B43]">
          Honest, practical guides written by our Punjab kitchen team—covering how to
          spot genuine Khewra Himalayan pink salt, test pure turmeric at home, store
          stone-ground spices for lasting aroma, and cook with whole-spice blends.
        </p>
      </header>

      <div className="mt-7 flex flex-wrap gap-1 rounded-xl bg-[#F3ECE2] p-1 sm:w-fit">
        {GUIDE_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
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

      <div className="mt-9 grid grid-cols-1 gap-x-8 gap-y-11 md:grid-cols-2 lg:grid-cols-3">
        {visibleGuides.map((guide) => (
          <article key={guide.slug} className="group flex flex-col">
            <a
              href={`/guides/${guide.slug}`}
              onClick={(e) => handleLinkClick(e, `/guides/${guide.slug}`)}
              className="flex h-full flex-col"
            >
              <ArticleCardImage guide={guide} />

              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#7A6F65]">
                <span className="font-medium text-[#9E3E1F]">{guide.category}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.displayDate}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.readTime}</span>
              </div>

              <h2 className="mt-2 font-serif text-[21px] font-medium leading-[1.28] text-[#261E19] transition-colors group-hover:text-[#9E3E1F]">
                {guide.title}
              </h2>

              <p className="mt-2 text-[14px] leading-[1.62] text-[#5B5047]">
                {guide.excerpt}
              </p>

              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[13.5px] font-semibold text-[#261E19] transition-colors group-hover:text-[#9E3E1F]">
                <span>Read full guide</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </a>
          </article>
        ))}
      </div>
    </main>
  );
}
