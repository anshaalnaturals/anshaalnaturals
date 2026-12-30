export type GuideCategory =
  | 'Purity Guides'
  | 'Kitchen Care'
  | 'Spice Craft'
  | 'Recipes & Rituals';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  seoTitle: string;
  excerpt: string;
  metaDescription: string;
  category: GuideCategory;
  publishedDate: string;
  displayDate: string;
  readTime: string;
  author: string;
  coverImage: string;
  coverAlt: string;
  coverAspect: '4/3' | 'portrait';
  intro: string[];
  sections: GuideSection[];
  faqs: GuideFaq[];
  relatedProductIds: string[];
}

export const GUIDE_CATEGORIES: Array<'All Guides' | GuideCategory> = [
  'All Guides',
  'Purity Guides',
  'Kitchen Care',
  'Spice Craft',
  'Recipes & Rituals',
];

export const GUIDES: GuideArticle[] = [
  {
    slug: 'himalayan-pink-salt-purity-guide',
    title: 'How to Identify Genuine Khewra Himalayan Pink Salt (5 Home Purity Tests)',
    seoTitle: 'How to Test Real Himalayan Pink Salt at Home | Anshaal Naturals',
    excerpt:
      'Learn how authentic Khewra pink salt behaves in water, why color varies from pale rose to deep blush, and five quick checks you can run in your own kitchen.',
    metaDescription:
      'Five simple home tests to identify genuine unrefined Khewra Himalayan pink salt versus dyed table salt, plus mineral color and storage tips.',
    category: 'Purity Guides',
    publishedDate: '2026-12-10',
    displayDate: 'December 10, 2026',
    readTime: '6 min read',
    author: 'Anshaal Naturals Kitchen Team',
    coverImage: '/images/guide_pink_salt_test.jpg',
    coverAlt:
      'Raw translucent Khewra Himalayan pink salt crystals beside a ceramic bowl of clear water on travertine stone',
    coverAspect: '4/3',
    intro: [
      'Genuine Himalayan pink salt is mined from ancient salt deposits in the Salt Range around Khewra, Pakistan. Its soft rose tint comes naturally from trace minerals—mainly small amounts of iron oxide—rather than artificial dye. Because demand has grown globally, dyed ordinary salt occasionally enters retail markets.',
      'Before buying a large pouch for daily cooking, you can check authenticity in less than five minutes using plain water, your fingers, and careful observation of the crystal grain.',
    ],
    sections: [
      {
        heading: '1. The Clear Water Dissolving Test',
        paragraphs: [
          'Fill a clear glass with room-temperature water and stir in half a teaspoon of fine or coarse pink salt. Real unrefined Khewra salt dissolves naturally, leaving the water either crystal clear or faintly cloudy from harmless insoluble minerals settling at the bottom.',
          'What you should never see is a bright neon-pink or orange ring of dye floating on the surface or staining the sides of the glass. Artificial food coloring releases quickly into water and leaves a uniform pink tint that looks unnatural compared to mineral sediment.',
        ],
        bullets: [
          'Genuine salt: water turns clear to softly hazy, with tiny natural mineral specks settling at the base.',
          'Dyed salt: water immediately turns bright pink, peach, or artificial red.',
        ],
      },
      {
        heading: '2. Look for Natural Color Variation',
        paragraphs: [
          'Mined rock salt never grows in one factory-identical shade. Look closely at a handful poured onto a white ceramic plate: authentic Khewra pink salt mixes translucent white crystals with pale blush, soft salmon, and occasional deeper rose flecks.',
          'If every single grain looks flat, chalky, and identically bright orange-pink—almost like colored craft sand—treat that as a warning sign that the salt may be coated with colorant.',
        ],
      },
      {
        heading: '3. Check Texture and Moisture Feel',
        paragraphs: [
          'Because real Himalayan pink salt contains zero chemical anti-caking agents (such as sodium ferrocyanide), it feels crisp and dry to the touch in a sealed pouch yet naturally attracts slight ambient humidity when left open during monsoon weather.',
          'Coarse crystals should fracture cleanly with irregular crystalline edges rather than crumbling into dusty chalk between your fingers.',
        ],
      },
      {
        heading: '4. Taste the Mineral Balance',
        paragraphs: [
          'Dissolve a tiny pinch on your tongue. Refined iodized table salt often hits with a sharp, metallic saltiness. Unrefined Khewra pink salt tastes cleaner, rounder, and gently savory without a harsh chemical aftertaste.',
          'Note that pink salt is still primarily sodium chloride (around 97–98%), so it should always be enjoyed in moderation as part of a balanced diet.',
        ],
      },
      {
        heading: '5. Verify Origin Labeling and Sealed Packaging',
        paragraphs: [
          'Always check that the pouch states Pakistan / Khewra origin, lists a single ingredient (100% unrefined Himalayan pink salt), and arrives heat-sealed in a moisture-barrier bag. Avoid buying loose, uncovered salt from open market sacks where humidity, dust, and cross-contamination degrade quality.',
        ],
        tip: 'Store fine culinary pink salt in a dry ceramic jar or keep it sealed inside its aroma-lock zip pouch away from stove steam.',
      },
    ],
    faqs: [
      {
        question: 'Is darker pink Himalayan salt always purer than pale salt?',
        answer:
          'No. Natural salt seams inside Khewra vary from nearly white to deep rose depending on localized trace mineral veins. Both pale and deeper pink crystals are authentic as long as they dissolve without leaving artificial dye.',
      },
      {
        question: 'Does Himalayan pink salt expire?',
        answer:
          'Pure rock salt does not spoil because microorganisms cannot grow on it. Kept dry and sealed, it remains fresh indefinitely, though fine grains can clump if exposed to kitchen steam.',
      },
      {
        question: 'Should pink salt replace iodized salt completely?',
        answer:
          'Natural pink salt contains negligible iodine. If your household relies on salt for iodine intake, include iodine-rich foods such as dairy, eggs, or seafood alongside pink salt, or consult a healthcare professional.',
      },
    ],
    relatedProductIds: ['himalayan-pink-salt', 'himalayan-pink-bath-salt'],
  },
  {
    slug: 'test-pure-turmeric-powder-at-home',
    title: 'Pure Haldi vs. Adulterated Turmeric: 4 Simple Kitchen Tests',
    seoTitle: 'Pure Haldi vs Adulterated Turmeric: 4 Home Tests | Anshaal Naturals',
    excerpt:
      'Commercial turmeric powder is sometimes stretched with starch, chalk, or synthetic yellow dyes. Here is how to spot pure single-origin haldi in your kitchen.',
    metaDescription:
      'Four practical kitchen tests to check turmeric powder (haldi) purity at home, including the warm water test, aroma check, and cooking behavior.',
    category: 'Purity Guides',
    publishedDate: '2026-12-12',
    displayDate: 'December 12, 2026',
    readTime: '5 min read',
    author: 'Anshaal Naturals Kitchen Team',
    coverImage: '/images/guide_turmeric_purity.jpg',
    coverAlt:
      'Vibrant golden ground turmeric powder falling from a wooden spoon beside dried whole haldi roots and a glass of water',
    coverAspect: '4/3',
    intro: [
      'Turmeric (haldi) is the golden backbone of South Asian cooking—from daily daal tadka to slow-simmered karahi and warm haldi doodh. Yet because ground turmeric is bought as a fine powder, it is historically one of the most frequently adulterated spices in wholesale supply chains.',
      'Common fillers include wheat or rice starch, yellow chalk dust, and artificial dyes designed to imitate the warm glow of high-curcumin Kasur turmeric. These four straightforward kitchen checks help you tell genuine stone-ground haldi apart from stretched mixes.',
    ],
    sections: [
      {
        heading: '1. The Warm Water Glass Test',
        paragraphs: [
          'Add one teaspoon of turmeric powder to a clear glass of warm water without stirring vigorously. Wait ten to fifteen minutes.',
          'Pure ground turmeric gradually sinks to the bottom, leaving the water above it a clear, softly tinted pale yellow. If the water immediately turns opaque, cloudy, or neon orange-yellow with dark streaks trailing downward, the powder likely contains added dye or chalk filler.',
        ],
      },
      {
        heading: '2. Rub It Between Your Palms',
        paragraphs: [
          'Take a small pinch of dry turmeric and rub it gently between your thumb and forefinger. Pure stone-ground haldi feels slightly velvety with natural earthiness and stains skin a warm golden amber that lingers softly even after rinsing with plain water.',
          'Starch-heavy turmeric feels unusually slippery and dusty, almost like talcum powder, and leaves very little natural pigment behind.',
        ],
      },
      {
        heading: '3. Smell Before It Hits the Pan',
        paragraphs: [
          'Freshly milled single-origin haldi smells warm, earthy, subtly peppery, and faintly citrusy when you open the pouch. Old or filler-bulk turmeric smells flat, dusty, or vaguely like raw flour.',
          'When bloomed gently in warm ghee or oil, genuine turmeric immediately releases a rich mustard-gold aroma without clumping into a gummy paste.',
        ],
      },
      {
        heading: '4. Watch How It Behaves in Hot Milk or Daal',
        paragraphs: [
          'Half a teaspoon of high-curcumin haldi is enough to turn a full pot of yellow daal or a mug of golden milk deeply luminous. If you find yourself adding two or three full teaspoons just to get color, the batch has likely lost potency to age or dilution.',
        ],
        tip: 'Always add turmeric into gently warmed oil—never smoking-hot oil—so its natural color blooms brightly instead of scorching bitter.',
      },
    ],
    faqs: [
      {
        question: 'Why does pure turmeric sometimes look more amber-orange than bright yellow?',
        answer:
          'Single-origin varieties like Kasur haldi naturally carry higher oil and curcumin content, giving them a deep golden-amber tone rather than pale lemon yellow.',
      },
      {
        question: 'How long does ground turmeric keep its full potency?',
        answer:
          'Stored in an airtight, light-blocking pouch or dark glass jar away from heat, freshly stone-ground turmeric retains strong color and aroma for 9 to 12 months.',
      },
    ],
    relatedProductIds: ['turmeric-powder-haldi', 'complete-5-pouch-essentials-box'],
  },
  {
    slug: 'store-whole-and-ground-spices',
    title: 'How to Store Homemade Spices for Maximum Aroma & Shelf Life',
    seoTitle: 'How to Store Spices for Maximum Aroma & Freshness | Anshaal Naturals',
    excerpt:
      'Heat, light, oxygen, and cooking steam quietly flatten the flavor of homemade spices. Follow these simple pantry habits to keep every pouch fragrant longer.',
    metaDescription:
      'Practical guide to storing whole and ground spices in warm kitchens: avoiding steam, choosing airtight containers, and shelf-life timelines.',
    category: 'Kitchen Care',
    publishedDate: '2026-12-15',
    displayDate: 'December 15, 2026',
    readTime: '5 min read',
    author: 'Anshaal Naturals Kitchen Team',
    coverImage: '/images/guide_spice_storage.jpg',
    coverAlt:
      'Dark amber glass spice jars and matte black airtight pouches arranged on a wooden pantry shelf away from direct sunlight',
    coverAspect: '4/3',
    intro: [
      'Even the purest stone-ground spices lose half their fragrance if stored improperly. Volatile essential oils—the compounds that make freshly ground coriander smell citrusy and red chilli smell bright and smoky—evaporate quickly when exposed to heat, bright light, and humidity.',
      'Fortunately, you do not need an expensive pantry makeover. Four everyday habits keep homemade spices tasting freshly milled for months, even in humid summer kitchens.',
    ],
    sections: [
      {
        heading: '1. Keep Spices Away From the Stove and Kettle',
        paragraphs: [
          'The narrow shelf directly above a stove looks convenient, yet it is the worst place in any kitchen for spices. Rising heat and steam slowly cook the aromatic oils inside your jars and invite clumping.',
          'Move daily spices to a cool side cabinet, drawer, or shaded walnut shelf at least an arm’s length from cooking burners, ovens, and sunlit windows.',
        ],
      },
      {
        heading: '2. Never Shake Spices Directly Over Steaming Pots',
        paragraphs: [
          'Tipping a spice pouch or jar directly over bubbling curry forces hot moisture inside the container. Within days, turmeric, coriander, and garlic-rich blends cake together and lose aroma.',
          'Instead, scoop what you need with a completely dry spoon into a small stainless steel bowl before cooking, then seal the main pouch right away.',
        ],
      },
      {
        heading: '3. Block Out Light With Matte Pouches or Amber Glass',
        paragraphs: [
          'Direct sunlight fades paprika and red chilli powder from vibrant crimson to dull brick brown, while dulling the golden curcumin in turmeric. Light-blocking matte zip pouches and dark amber glass jars protect pigments far better than clear plastic tubs on open counters.',
        ],
        bullets: [
          'Whole spices (cardamom, cumin, peppercorns): 18–24 months in airtight storage.',
          'Ground single spices (turmeric, chilli, coriander): 9–12 months for peak aroma.',
          'Dry-roasted blends (garam masala): 6–8 months for brightest fragrance.',
          'Dried herbs (Kasuri methi): 6–10 months sealed away from moisture.',
        ],
      },
      {
        heading: '4. Buy Smaller Fresh Batches Instead of Multi-Year Bulk',
        paragraphs: [
          'For home kitchens, 100g to 250g refill pouches rotated regularly always outperform a massive bucket kept open for two years. If you do stock up on extra pouches during a seasonal sale, keep backup bags heat-sealed inside a cool, dark cupboard until your current pouch runs empty.',
        ],
        tip: 'Label refill jars with the date you opened the pouch using masking tape and a marker—it takes five seconds and stops stale spices from lingering in the back of the cabinet.',
      },
    ],
    faqs: [
      {
        question: 'Should I store spices in the refrigerator?',
        answer:
          'Generally no, except in very hot, humid climates for oily red chillies. Moving cold jars in and out of the fridge causes condensation inside the jar, which speeds up clumping.',
      },
      {
        question: 'Can I keep spices inside their original matte zip-lock pouch?',
        answer:
          'Yes. Quality light-blocking foil-lined zip pouches protect better against UV light and oxygen than many thin clear spice jars, provided you press excess air out before zipping shut.',
      },
    ],
    relatedProductIds: ['whole-aromatics-pantry-trio', 'complete-5-pouch-essentials-box'],
  },
  {
    slug: 'authentic-punjabi-garam-masala-guide',
    title: 'The Complete Guide to Balancing Homemade Garam Masala',
    seoTitle: 'How to Balance & Use Homemade Garam Masala | Anshaal Naturals',
    excerpt:
      'Garam masala is not meant to make food spicy-hot—it is crafted to make a dish smell unforgettable. Learn the ratio principles and exact moment to add it.',
    metaDescription:
      'Learn what makes authentic Punjabi homemade garam masala balanced, when to add it to curries and rice, and how roasting changes its aroma.',
    category: 'Spice Craft',
    publishedDate: '2026-12-18',
    displayDate: 'December 18, 2026',
    readTime: '6 min read',
    author: 'Anshaal Naturals Kitchen Team',
    coverImage: '/images/guide_garam_masala_roast.jpg',
    coverAlt:
      'Whole green cardamom pods, cinnamon sticks, star anise, cloves, black pepper, and cumin toasting in a cast-iron skillet',
    coverAspect: '4/3',
    intro: [
      'Literally translating to “warming spice blend,” garam masala is the finishing signature of Pakistani and North Indian home cooking. Unlike commercial mixes overloaded with cheap coriander husk and fiery chilli filler, a truly royal homemade garam masala leans on aromatic whole spices toasted gently and ground fine.',
      'Understanding how each spice plays its role—and the exact minute to sprinkle it into your pot—transforms everyday daal, pulao, and chicken karahi instantly.',
    ],
    sections: [
      {
        heading: '1. The Three Pillars of a Balanced Blend',
        paragraphs: [
          'Every great family recipe balances three distinct flavor layers so no single spice dominates the pot:',
        ],
        bullets: [
          'Earthy base: whole cumin (zeera), black peppercorns (kali mirch), and a touch of roasted coriander seeds.',
          'Warm backbone: cinnamon bark (daar chini), black cardamom (bari elaichi), and whole cloves (laung).',
          'Sweet floral lift: green cardamom (choti elaichi), star anise (badiyan), mace (javitri), and a hint of nutmeg (jaiphal).',
        ],
      },
      {
        heading: '2. Why Low-Heat Dry Roasting Matters',
        paragraphs: [
          'Cast-iron dry roasting wakes up dormant essential oils inside whole seeds and barks. The secret is patience: use a completely dry pan on low heat, swirling continuously for just 2–3 minutes until the cumin turns fragrant and one shade deeper.',
          'Over-roasting past the fragrant stage burns the delicate floral notes of cardamom and turns cloves aggressively bitter. Always transfer toasted spices onto a cool ceramic plate right away so carryover heat stops instantly, and let them cool completely before grinding.',
        ],
      },
      {
        heading: '3. When to Add Garam Masala While Cooking',
        paragraphs: [
          'The most common mistake in home cooking is frying garam masala right at the start alongside onions and ginger-garlic paste. Extended boiling cooks away its finest top-note aromatics.',
          'Sprinkle half to one teaspoon of garam masala during the final 3–5 minutes of simmering—or right before covering the pot for dum—then let the dish rest covered for five minutes before serving.',
        ],
        tip: 'For richer gravies like korma or nihari, divide your garam masala: half in the final simmer and a delicate pinch over the steaming serving dish right at the table.',
      },
    ],
    faqs: [
      {
        question: 'Does garam masala make a dish hotter?',
        answer:
          'No—while black pepper and cloves add gentle warmth, garam masala is primarily aromatic rather than hot. Heat comes from red chilli powder or fresh green chillies.',
      },
      {
        question: 'Can I use garam masala on non-curry dishes?',
        answer:
          'Yes. Try a small pinch mixed into roasted cauliflower, buttered basmati rice, chickpea salads, or grilled chicken marinades for subtle warmth.',
      },
    ],
    relatedProductIds: ['homemade-royal-garam-masala', 'cumin-powder-zeera'],
  },
  {
    slug: 'kasuri-methi-uses-and-recipes',
    title: '7 Everyday Ways to Cook With Aromatic Kasuri Methi',
    seoTitle: '7 Everyday Ways to Cook With Kasuri Methi | Anshaal Naturals',
    excerpt:
      'A single crushed teaspoon of sun-dried fenugreek leaves gives humble curries, parathas, and grilled dishes unmistakable restaurant-style fragrance.',
    metaDescription:
      'Discover seven easy ways to use Kasuri methi (dried fenugreek leaves) in curries, daal, naan, parathas, and marinades—plus the palm-crushing technique.',
    category: 'Recipes & Rituals',
    publishedDate: '2026-12-21',
    displayDate: 'December 21, 2026',
    readTime: '5 min read',
    author: 'Anshaal Naturals Kitchen Team',
    coverImage: '/images/prod_kasuri_methi.jpg',
    coverAlt:
      'Anshaal Naturals matte black aroma-lock pouch of pure green sun-dried Kasuri Methi fenugreek leaves',
    coverAspect: 'portrait',
    intro: [
      'Named after the fertile Kasur region of Punjab, Kasuri methi (sun-dried fenugreek leaves) is one of the smartest secret weapons in South Asian kitchens. When rubbed briskly between your palms, the emerald-green leaves release a warm, maple-herbal aroma that bridges rich tomatoes, cream, and smoky cumin effortlessly.',
      'Here is how to unlock its full fragrance—and seven simple meals where a single teaspoon makes all the difference.',
    ],
    sections: [
      {
        heading: 'The Essential Palm-Crush Technique',
        paragraphs: [
          'Always rub dried Kasuri methi firmly between both palms directly above the pot so the leaves crumble into a fragrant flake powder and release essential oils straight into the steam. If the weather is humid and the leaves feel slightly soft, warm them for just 15–20 seconds in a dry skillet first, then let them cool for half a minute before crushing.',
        ],
      },
      {
        heading: '7 Easy Dishes Elevated by Kasuri Methi',
        paragraphs: ['Start with ½ to 1 teaspoon per pot and adjust to taste:'],
        bullets: [
          'Aloo Gosht & Chicken Karahi: Crush over the finished gravy during the last two minutes off the heat for classic aroma.',
          'Creamy Daal Makhani or Chana Masala: Stir into butter-finished lentils so the gentle bittersweet edge balances heavy richness.',
          'Flaky Methi Parathas: Knead 2 tablespoons of lightly crumbled leaves directly into whole-wheat dough with salt and ghee.',
          'Paneer or Chicken Tikka Marinade: Whisk into thick yogurt with turmeric, red chilli, cumin, and lemon before grilling.',
          'Garlic Butter Naan & Tawa Roti: Brush hot flatbread with melted butter dusted lightly with crushed methi and chopped coriander.',
          'Dry Aloo Methi & Bhindi Masala: Toss over golden roasted potatoes in the final minute so the leaves stay bright green.',
          'Spiced Yogurt Raita: Blend a small pinch into whisked yogurt with roasted cumin and pink salt for a fragrant cooling dip.',
        ],
        tip: 'Avoid boiling Kasuri methi for more than 2–3 minutes—long simmering dulls its sweet herbal lift and brings out excessive bitterness.',
      },
    ],
    faqs: [
      {
        question: 'Why does good Kasuri methi look muted green rather than brown?',
        answer:
          'Gentle shade-and-sun drying preserves natural chlorophyll and volatile leaf oils. Dull brownish-yellow leaves with lots of thick woody stems indicate older stock or rough bulk processing.',
      },
      {
        question: 'Can I substitute fresh fenugreek leaves with dried Kasuri methi?',
        answer:
          'They behave differently. Dried Kasuri methi is much more concentrated and used mainly as a finishing herb—use roughly 1 teaspoon of dried leaves in place of 2–3 tablespoons of fresh leaves.',
      },
    ],
    relatedProductIds: ['kasuri-methi', 'coriander-powder-dhaniya'],
  },
  {
    slug: 'himalayan-pink-bath-salt-rituals',
    title: 'How to Use Mineral Himalayan Pink Bath Salt for Relaxation',
    seoTitle: 'How to Use Himalayan Pink Bath Salt | Anshaal Naturals',
    excerpt:
      'Unwind after long days with a pure, fragrance-free Khewra mineral soak—for full baths, tired-foot basins, and gentle body exfoliation.',
    metaDescription:
      'Step-by-step guide to using coarse Himalayan pink mineral bath salt for soothing warm baths, tired-foot soaks, and natural home spa rituals.',
    category: 'Recipes & Rituals',
    publishedDate: '2026-12-24',
    displayDate: 'December 24, 2026',
    readTime: '4 min read',
    author: 'Anshaal Naturals Kitchen Team',
    coverImage: '/images/prod_bath_salt.jpg',
    coverAlt:
      'Anshaal Naturals matte black pouch of coarse Khewra Himalayan pink mineral bath salt crystals',
    coverAspect: 'portrait',
    intro: [
      'Coarse Khewra pink bath salt contains no synthetic perfumes, foaming sulfates, or artificial dyes—just pure sun-aged crystalline mineral salt mined straight from deep Himalayan deposits. Whether you want a calming weekend bath or a quick fifteen-minute foot soak after a long shift, unrefined mineral salt makes home recovery wonderfully simple.',
    ],
    sections: [
      {
        heading: '1. Full Warm Mineral Bath',
        paragraphs: [
          'Fill a standard bathtub with comfortably warm water (not scalding hot, which dries out skin). Pour in 1 to 2 cups of coarse Himalayan pink bath salt and swirl gently with your hand until the crystals dissolve. Soak quietly for 15–20 minutes, rinse lightly with lukewarm water afterward, and apply a simple unscented moisturizer while skin is still slightly damp.',
        ],
      },
      {
        heading: '2. Fifteen-Minute Tired Foot Soak',
        paragraphs: [
          'No bathtub? A deep basin works wonderfully. Dissolve 3 to 4 tablespoons of pink mineral salt into warm water deep enough to cover your ankles. Rest your feet for 15 minutes to soften dry heels and ease daily tension, then pat dry gently with a clean towel.',
        ],
        bullets: [
          'Optional calm blend: add 2 drops of pure lavender essential oil mixed first with a teaspoon of coconut or almond oil.',
          'Post-walk refresh: cool the basin water slightly in summer for a revitalizing foot rinse.',
        ],
      },
      {
        heading: '3. Safety & Skin Care Notes',
        paragraphs: [
          'Always patch-test if you have highly sensitive skin, and avoid soaking broken cuts, fresh scratches, or sunburned areas—concentrated salt will sting. Rinse bathtub enamel after emptying so mineral crystals do not leave subtle residue.',
        ],
        tip: 'Keep coarse bath salt tightly zipped after scooping—bathroom steam quickly clumps open pouches.',
      },
    ],
    faqs: [
      {
        question: 'Is bath salt the same as culinary Himalayan pink salt?',
        answer:
          'Bath salt uses the same authentic mineral crystal family mined from Khewra, cut in a coarser grain designed for soaking and spa rituals rather than table sprinkling. Keep dedicated kitchen and bath pouches separate for hygiene.',
      },
      {
        question: 'How often can I take a Himalayan salt soak?',
        answer:
          'Two to three warm mineral soaks per week work comfortably for most adults. Drink a glass of plain water afterward and moisturize dry skin.',
      },
    ],
    relatedProductIds: ['himalayan-pink-bath-salt', 'himalayan-pink-salt'],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
