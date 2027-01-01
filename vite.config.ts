import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';
import {GUIDES} from './src/data/guides.ts';
import {INFO_PAGES} from './src/data/policies.ts';
import {PRODUCTS} from './src/data/catalog.ts';
import {DEFAULT_STORE_SETTINGS} from './src/config/sale.ts';
import {
  buildMetaCatalogRows,
  serializeMetaCatalogCsv,
  serializeMetaCatalogXml,
} from './src/lib/metaCatalog.ts';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const SITE_ORIGIN = 'https://anshaalnaturals.com';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStaticPageHtml(
  templateHtml: string,
  options: {
    routePath: string;
    title: string;
    description: string;
    image?: string;
    jsonLd?: Record<string, unknown>;
    bodyHtml: string;
  }
): string {
  const canonical = `${SITE_ORIGIN}${options.routePath}`;
  const ogImage = options.image ? `${SITE_ORIGIN}${options.image}` : `${SITE_ORIGIN}/images/hero_banner.jpg`;

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(options.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(options.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(options.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(options.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(options.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(options.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
  );

  if (options.jsonLd) {
    html = html.replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">${JSON.stringify(options.jsonLd)}</script>`
    );
  }

  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${options.bodyHtml}</div>`
  );
  return html;
}

const staticNavHtml = `<nav><a href="/">Home</a> · <a href="/guides">Kitchen Guides</a> · <a href="/about">About Us</a> · <a href="/contact">Contact Us</a> · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms">Terms</a> · <a href="/refund-policy">Refund Policy</a></nav>`;

function writeStaticRoute(distDir: string, routePath: string, html: string) {
  const rel = routePath.replace(/^\/+/, '');
  const targetDir = path.resolve(distDir, rel);
  fs.mkdirSync(targetDir, {recursive: true});
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Emits static pre-populated SEO HTML files for every guide and policy route
      // so crawlers (Googlebot / AdSense) receive unique HTTP 200 HTML immediately.
      {
        name: 'generate-static-seo-pages',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(rootDir, 'dist');
          const templatePath = path.join(distDir, 'index.html');
          if (!fs.existsSync(templatePath)) return;
          const templateHtml = fs.readFileSync(templatePath, 'utf8');

          // 1. /guides index
          const guideIndexBody = `<main style="max-width:820px;margin:0 auto;padding:32px 20px;font-family:sans-serif;line-height:1.7">${staticNavHtml}<h1>Kitchen Guides, Purity Tests &amp; Spice Craft</h1><p>Original guides written by the Anshaal Naturals kitchen team in Punjab, Pakistan.</p><ul>${GUIDES.map(
            (g) =>
              `<li><a href="/guides/${escapeHtml(g.slug)}"><strong>${escapeHtml(g.title)}</strong></a> — ${escapeHtml(g.excerpt)}</li>`
          ).join('')}</ul></main>`;
          writeStaticRoute(
            distDir,
            '/guides',
            buildStaticPageHtml(templateHtml, {
              routePath: '/guides',
              title: 'Kitchen Guides & Purity Tests | Anshaal Naturals',
              description:
                'Original kitchen guides, home spice purity tests, storage habits, and recipes from the Anshaal Naturals Punjab kitchen team.',
              bodyHtml: guideIndexBody,
            })
          );

          // 2. Each /guides/:slug article
          for (const guide of GUIDES) {
            const sectionsHtml = guide.sections
              .map(
                (s) =>
                  `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs
                    .map((p) => `<p>${escapeHtml(p)}</p>`)
                    .join('')}${
                    s.bullets?.length
                      ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
                      : ''
                  }${s.tip ? `<p><strong>Kitchen Tip:</strong> ${escapeHtml(s.tip)}</p>` : ''}</section>`
              )
              .join('');
            const faqHtml = guide.faqs
              .map(
                (f) =>
                  `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`
              )
              .join('');
            const bodyHtml = `<main style="max-width:780px;margin:0 auto;padding:32px 20px;font-family:sans-serif;line-height:1.7">${staticNavHtml}<article><p>${escapeHtml(guide.category)} · ${escapeHtml(guide.displayDate)} · ${escapeHtml(guide.readTime)}</p><h1>${escapeHtml(guide.title)}</h1><p>By ${escapeHtml(guide.author)}</p>${guide.intro
              .map((p) => `<p>${escapeHtml(p)}</p>`)
              .join('')}${sectionsHtml}<h2>Frequently Asked Questions</h2>${faqHtml}</article></main>`;

            writeStaticRoute(
              distDir,
              `/guides/${guide.slug}`,
              buildStaticPageHtml(templateHtml, {
                routePath: `/guides/${guide.slug}`,
                title: guide.seoTitle,
                description: guide.metaDescription,
                image: guide.coverImage,
                jsonLd: {
                  '@context': 'https://schema.org',
                  '@type': 'Article',
                  headline: guide.title,
                  description: guide.metaDescription,
                  image: `${SITE_ORIGIN}${guide.coverImage}`,
                  datePublished: guide.publishedDate,
                  dateModified: guide.publishedDate,
                  author: {
                    '@type': 'Organization',
                    name: guide.author,
                    url: `${SITE_ORIGIN}/about`,
                  },
                  publisher: {
                    '@type': 'Organization',
                    name: 'Anshaal Naturals',
                    logo: {
                      '@type': 'ImageObject',
                      url: `${SITE_ORIGIN}/images/brand_logo.png`,
                    },
                  },
                },
                bodyHtml,
              })
            );
          }

          // 3. Policy & company pages
          const staticPolicyCopy: Record<string, string> = {
            about: `<p>Anshaal Naturals sources single-origin Punjab spices and authentic Khewra Himalayan pink salt, mills in small weekly batches, and packs fresh in light-blocking aroma-lock pouches shipped across Pakistan and over 45 countries.</p><p>Zero fillers, starch, husk bulk, anti-caking agents, or artificial food colors.</p>`,
            contact: `<p>Email: care@anshaalnaturals.com</p><p>WhatsApp: +92 300 8421956</p><p>Dispatch Hub: Punjab, Pakistan</p>`,
            privacy: `<p>Anshaal Naturals respects your privacy. We collect order contact details solely to process, ship, and support your purchases.</p><h2>Google AdSense &amp; Advertising Cookies</h2><p>This website uses Google AdSense. Third-party vendors, including Google, use cookies (such as the DoubleClick cookie) to serve ads based on a user's prior visits to anshaalnaturals.com or other websites. Users may opt out of personalized advertising by visiting <a href="https://myadcenter.google.com/">Google Ad Settings</a> or <a href="https://www.aboutads.info/choices/">www.aboutads.info/choices</a>.</p><p>For privacy requests, email care@anshaalnaturals.com.</p>`,
            terms: `<p>All prices are calculated from PKR base rates. Pakistan orders ship via TCS or Leopards Express (2–4 business days; free delivery over PKR 1,000). We accept Cash on Delivery (Pakistan) and Bank Transfer / IBAN / Raast.</p>`,
            refunds: `<p>Unopened, sealed pouches may be returned or exchanged within 7 days of delivery in Pakistan or 14 days internationally. Report damaged or incorrect items within 48 hours to care@anshaalnaturals.com or WhatsApp +92 300 8421956. Approved refunds process within 3–5 business days.</p>`,
          };

          for (const meta of Object.values(INFO_PAGES)) {
            const bodyHtml = `<main style="max-width:780px;margin:0 auto;padding:32px 20px;font-family:sans-serif;line-height:1.7">${staticNavHtml}<article><h1>${escapeHtml(meta.title)}</h1>${staticPolicyCopy[meta.id] ?? ''}</article></main>`;
            writeStaticRoute(
              distDir,
              meta.path,
              buildStaticPageHtml(templateHtml, {
                routePath: meta.path,
                title: meta.seoTitle,
                description: meta.metaDescription,
                bodyHtml,
              })
            );
          }
        },
      },
      // Emits Meta Commerce Manager product catalog feeds (XML + CSV) directly
      // from src/data/catalog.ts and DEFAULT_STORE_SETTINGS so products stay in sync.
      {
        name: 'generate-meta-catalog-feeds',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(rootDir, 'dist');
          if (!fs.existsSync(distDir)) return;
          const rows = buildMetaCatalogRows(PRODUCTS, DEFAULT_STORE_SETTINGS);
          fs.writeFileSync(
            path.join(distDir, 'meta-catalog.xml'),
            serializeMetaCatalogXml(rows),
            'utf8'
          );
          fs.writeFileSync(
            path.join(distDir, 'meta-catalog.csv'),
            serializeMetaCatalogCsv(rows),
            'utf8'
          );
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
