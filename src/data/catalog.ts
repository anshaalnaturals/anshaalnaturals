import type {
  CategoryShowcaseItem,
  CurrencyCode,
  PlacedOrder,
  Product,
  ProductCategory,
  ShippingRegion,
  Testimonial,
} from '../types';

export const WHATSAPP_NUMBER = '923008421956';
export const WHATSAPP_DISPLAY = '+92 300 8421956';
export const SUPPORT_EMAIL = 'care@anshaalnaturals.com';
export const FREE_PK_SHIPPING_THRESHOLD = 1000;

export const CURRENCIES: Record<
  CurrencyCode,
  { label: string; symbol: string; rateFromPkr: number; decimals: number }
> = {
  PKR: { label: 'PKR (Rs)', symbol: 'PKR ', rateFromPkr: 1, decimals: 0 },
  USD: { label: 'USD ($)', symbol: '$', rateFromPkr: 1 / 278, decimals: 2 },
  GBP: { label: 'GBP (£)', symbol: '£', rateFromPkr: 1 / 352, decimals: 2 },
  AED: { label: 'AED (د.إ)', symbol: 'AED ', rateFromPkr: 1 / 75.7, decimals: 2 },
  EUR: { label: 'EUR (€)', symbol: '€', rateFromPkr: 1 / 301, decimals: 2 },
  CAD: { label: 'CAD ($)', symbol: 'CA$', rateFromPkr: 1 / 201, decimals: 2 },
};

export function formatMoney(amountPkr: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const converted = amountPkr * cfg.rateFromPkr;
  if (currency === 'PKR') {
    return `PKR ${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${cfg.symbol}${converted.toFixed(cfg.decimals)}`;
}

export const CATEGORIES: ProductCategory[] = [
  'All Products',
  'Himalayan Pink Salt',
  'Pure Spices',
  'Homemade Blends',
  'Bundles',
];

export const CATEGORY_SHOWCASE: CategoryShowcaseItem[] = [
  {
    id: 'cat-salt',
    title: 'Himalayan Pink Salt',
    subtitle: 'Culinary & mineral bath salt',
    image: '/images/prod_pink_salt.jpg',
    targetCategory: 'Himalayan Pink Salt',
  },
  {
    id: 'cat-spices',
    title: 'Turmeric & Pure Spices',
    subtitle: 'Haldi, Red Chilli & Coriander',
    image: '/images/prod_turmeric.jpg',
    targetCategory: 'Pure Spices',
  },
  {
    id: 'cat-herbs',
    title: 'Kasuri Methi & Herbs',
    subtitle: 'Shade-dried fenugreek leaves',
    image: '/images/prod_kasuri_methi.jpg',
    targetCategory: 'Pure Spices',
    searchHint: 'methi',
  },
  {
    id: 'cat-bundles',
    title: 'Blends & Harvest Boxes',
    subtitle: 'Garam Masala & 5-Pouch Box',
    image: '/images/prod_essentials_box.jpg',
    targetCategory: 'Bundles',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'himalayan-pink-salt',
    name: 'Himalayan Pink Salt',
    category: 'Himalayan Pink Salt',
    tag: 'Bestseller',
    shortDescription:
      'Pure, unrefined culinary salt packed in resealable matte black aroma-lock pouches. Zero anti-caking agents or bleaching.',
    fullDescription:
      'Mined directly from the ancient Khewra Salt Range in Punjab, our culinary Himalayan Pink Salt is hand-selected, washed with pure brine, sun-dried, and carefully graded for everyday cooking and table finishing. Naturally rich in 84 trace minerals with a clean, balanced salinity.',
    origin: 'Khewra Salt Range, Punjab',
    image: '/images/prod_pink_salt.jpg',
    purityNotes: [
      '100% unrefined food-grade Khewra crystal salt',
      'Zero anti-caking chemicals, iodine additives, or bleaching',
      'Resealable light-blocking matte black aroma-lock pouch',
    ],
    grindNote: 'Fine culinary table grind — ideal for cooking & seasoning',
    variants: [
      { label: '500g Pouch', pricePkr: 650, weightGrams: 500 },
      { label: '1kg Pantry Pack', pricePkr: 1190, weightGrams: 1000 },
      { label: '2kg Family Reserve', pricePkr: 2190, weightGrams: 2000 },
    ],
  },
  {
    id: 'himalayan-pink-bath-salt',
    name: 'Himalayan Pink Bath Salt',
    category: 'Himalayan Pink Salt',
    tag: 'Wellness Edition',
    shortDescription:
      '100% pure coarse Khewra pink salt crystals in our blush mineral pouch—unscented, dye-free, and naturally mineral rich.',
    fullDescription:
      'Coarse-crushed spa-grade Himalayan pink rock salt crystals harvested deep inside Khewra. Packed in our signature blush mineral zip-lock pouch, free from synthetic perfumes, artificial dyes, and harsh stabilizers—ideal for restorative baths and foot soaks.',
    origin: 'Khewra Salt Range, Punjab',
    image: '/images/prod_bath_salt.jpg',
    purityNotes: [
      'Coarse spa-grade pink crystal cut for slow mineral release',
      'Unscented, dye-free, and safe for sensitive skin rituals',
      'Sealed in moisture-shield blush mineral pouch',
    ],
    grindNote: 'Coarse mineral crystals (2–5mm) for baths & foot soaks',
    variants: [
      { label: '500g Pouch', pricePkr: 790, weightGrams: 500 },
      { label: '1kg Spa Reserve', pricePkr: 1450, weightGrams: 1000 },
    ],
  },
  {
    id: 'turmeric-powder-haldi',
    name: 'Turmeric Powder (Haldi)',
    category: 'Pure Spices',
    tag: 'High Curcumin',
    shortDescription:
      'Vibrant golden turmeric milled fresh in our signature 500g airtight pouch. Zero starch fillers or food dyes.',
    fullDescription:
      'Single-origin whole turmeric rhizomes sourced directly from organic growers in Kasur. Washed, cured, sun-dried, and stone-milled slowly in weekly micro-batches to preserve natural curcumin potency, warm earthy aroma, and vivid golden color.',
    origin: 'Kasur Organic Farms, Punjab',
    image: '/images/prod_turmeric.jpg',
    purityNotes: [
      'Single-origin Kasur finger turmeric (high curcumin)',
      'Cool stone-milled weekly for vivid color and essential oils',
      'Zero starch, flour fillers, or synthetic yellow dyes',
    ],
    grindNote: 'Silky micro-milled golden powder for curries & golden milk',
    variants: [
      { label: '500g Pouch', pricePkr: 1290, weightGrams: 500 },
      { label: '250g Pouch', pricePkr: 690, weightGrams: 250 },
      { label: '1kg Reserve', pricePkr: 2420, weightGrams: 1000 },
    ],
  },
  {
    id: 'kasuri-methi',
    name: 'Kasuri Methi (Fenugreek)',
    category: 'Pure Spices',
    tag: 'New Arrival',
    shortDescription:
      'Hand-picked aromatic green dried fenugreek leaves cleaned free of stems and sealed in our 100g aroma-lock pouch.',
    fullDescription:
      'Grown in the fertile fields of Kasur—the birthplace of world-famous fenugreek. Our leaves are plucked young, shade-dried to protect their bright green hue and unmistakable bittersweet perfume, then hand-sifted free of woody stems and dust.',
    origin: 'Kasur Fields, Punjab',
    image: '/images/prod_kasuri_methi.jpg',
    purityNotes: [
      'Shade-dried whole green leaves preserving vibrant aroma',
      'Hand-sifted to remove twigs, stems, and field dust',
      'Zero artificial green coloring or preservatives',
    ],
    grindNote: 'Whole delicate leaves — crush between palms while finishing',
    variants: [
      { label: '100g Pouch', pricePkr: 420, weightGrams: 100 },
      { label: '250g Pack', pricePkr: 950, weightGrams: 250 },
      { label: '500g Chef Pack', pricePkr: 1790, weightGrams: 500 },
    ],
  },
  {
    id: 'red-chilli-lal-mirch',
    name: 'Red Chilli (Lal Mirch)',
    category: 'Pure Spices',
    tag: 'Pure Heat',
    shortDescription:
      'Pure, hand-sorted red chilies milled without dyes or husk fillers. Choose fine powder, crushed flakes, or Kashmiri blend.',
    fullDescription:
      'Sun-ripened red chilies from Kunri and northern valleys, hand-picked and stem-trimmed before cold milling. Delivers clean, bright warmth and rich natural crimson color with zero sawdust, brick dust, or artificial Sudan dyes.',
    origin: 'Kunri & Northern Valleys',
    image: '/images/prod_red_chilli.jpg',
    purityNotes: [
      'Hand-sorted whole sun-dried red chilies, stems removed',
      'Tested free of added red dyes, oil coatings, or husk fillers',
      'Natural vibrant heat that blooms smoothly in hot oil',
    ],
    grindNote: 'Clean fine mill for balanced everyday heat & color',
    variants: [
      { label: '500g Pouch', pricePkr: 1250, weightGrams: 500 },
      { label: '250g Pouch', pricePkr: 680, weightGrams: 250 },
      { label: '1kg Reserve', pricePkr: 2350, weightGrams: 1000 },
    ],
  },
  {
    id: 'coriander-powder-dhaniya',
    name: 'Coriander Powder (Dhaniya)',
    category: 'Pure Spices',
    shortDescription:
      'Triple-sifted whole coriander seeds lightly roasted and freshly milled into fragrant homemade dhaniya powder.',
    fullDescription:
      'Plump, sun-dried coriander seeds sourced from Punjab smallholder farms. Triple-cleaned, gently toasted to awaken their citrusy-sweet volatile oils, and stone-milled to a fresh, airy grind that thickens gravies naturally.',
    origin: 'Selected Punjab Smallholders',
    image: '/images/prod_coriander.jpg',
    purityNotes: [
      'Triple-sifted whole seeds — no stems or husk dilution',
      'Lightly roasted before milling for warm citrusy fragrance',
      'Packed same day into aroma-lock zip pouches',
    ],
    grindNote: 'Fresh medium-fine grind for rich gravy body & aroma',
    variants: [
      { label: '500g Pouch', pricePkr: 890, weightGrams: 500 },
      { label: '250g Pouch', pricePkr: 490, weightGrams: 250 },
      { label: '1kg Reserve', pricePkr: 1680, weightGrams: 1000 },
    ],
  },
  {
    id: 'homemade-royal-garam-masala',
    name: 'Homemade Royal Garam Masala',
    category: 'Homemade Blends',
    tag: 'House Recipe',
    shortDescription:
      'Hand-cleaned whole spices dry-roasted in cast iron and freshly ground in micro-batches for unmatched finishing aroma.',
    fullDescription:
      'Our heirloom family blend crafted from whole green & black cardamom, Ceylon-grade cinnamon, cloves, mace, nutmeg, star anise, bay leaf, black pepper, and white cumin. Dry-roasted slowly in cast iron and milled fresh every week.',
    origin: 'Anshaal Kitchen, Small-Batch Crafted',
    image: '/images/prod_garam_masala.jpg',
    purityNotes: [
      '10+ whole aromatic spices — zero filler cumin or coriander bulk',
      'Slow cast-iron dry roasted in weekly micro-batches',
      'Deep, complex finishing perfume without harsh bitterness',
    ],
    grindNote: 'Fine aromatic finishing blend — pinch in just before serving',
    variants: [
      { label: '150g Pouch', pricePkr: 890, weightGrams: 150 },
      { label: '300g Pouch', pricePkr: 1650, weightGrams: 300 },
      { label: '500g Chef Pack', pricePkr: 2590, weightGrams: 500 },
    ],
  },
  {
    id: 'cumin-powder-zeera',
    name: 'Cumin Powder (Zeera)',
    category: 'Pure Spices',
    tag: 'New Arrival',
    shortDescription:
      'Pure aromatic cumin powder packed in our signature matte black zip-lock pouch—zero fillers or added starch.',
    fullDescription:
      'Bold, oily cumin seeds hand-winnowed to remove stones and dust, lightly toasted for depth, and stone-milled into a warm, earthy powder that anchors biryanis, tarka dals, marinades, and raitas.',
    origin: 'Selected Punjab Smallholders',
    image: '/images/prod_cumin.jpg',
    purityNotes: [
      '100% pure whole zeera seed — zero husk or starch blending',
      'Rich natural essential oil content for unmistakable aroma',
      'Packed fresh in matte black zip-lock pouch',
    ],
    grindNote: 'Aromatic medium-fine grind for tarka, rubs & curries',
    variants: [
      { label: '250g Pouch', pricePkr: 790, weightGrams: 250 },
      { label: '500g Pouch', pricePkr: 1490, weightGrams: 500 },
      { label: '1kg Reserve', pricePkr: 2850, weightGrams: 1000 },
    ],
  },
  {
    id: 'black-pepper-kali-mirch',
    name: 'Black Pepper (Kali Mirch)',
    category: 'Pure Spices',
    tag: 'High Aroma',
    shortDescription:
      'Sharp, fragrant pure black pepper sealed in our matte black aroma-lock pouch. Choose fine grind or coarse cracked.',
    fullDescription:
      'Heavy, plump Malabar-grade whole peppercorns selected for high piperine warmth and citrusy pine notes. Milled cool so the sharp aromatic punch stays trapped inside every resealable matte pouch.',
    origin: 'Imported Whole Malabar Grade',
    image: '/images/prod_black_pepper.jpg',
    purityNotes: [
      'High-density bold peppercorns with intense natural bite',
      'Zero papaya seed or shell powder adulteration',
      'Cold-milled to preserve sharp volatile pepper oils',
    ],
    grindNote: 'Fresh fine grind for everyday cooking & finishing',
    variants: [
      { label: '250g Pouch', pricePkr: 950, weightGrams: 250 },
      { label: '500g Pouch', pricePkr: 1790, weightGrams: 500 },
      { label: '1kg Reserve', pricePkr: 3390, weightGrams: 1000 },
    ],
  },
  {
    id: 'whole-aromatics-pantry-trio',
    name: 'Whole Aromatics Pantry Trio',
    category: 'Pure Spices',
    tag: 'Chef Favorite',
    shortDescription:
      'Three essential whole spices sifted by hand to remove dust and twigs, sealed immediately to lock in essential oils.',
    fullDescription:
      'An heirloom pantry upgrade featuring whole green cardamom pods, whole royal cumin seeds, and whole golden coriander seeds. Sifted by hand for uniform wholeness and packed either in airtight walnut-lid glass jars or aroma-lock refills.',
    origin: 'Single-Origin Whole Harvest',
    image: '/images/prod_pantry_trio.jpg',
    purityNotes: [
      'Includes whole green cardamom, cumin & coriander seeds',
      'Hand-sifted to keep pods plump, green, and dust-free',
      'Refillable walnut-lid apothecary jars ideal for open shelves',
    ],
    grindNote: 'Whole intact spices — toast or grind fresh at home',
    variants: [
      { label: '3×150g Jar Set', pricePkr: 2450, weightGrams: 450 },
      { label: '3×250g Refill Trio', pricePkr: 2990, weightGrams: 750 },
    ],
  },
  {
    id: 'complete-5-pouch-essentials-box',
    name: 'Complete 5-Pouch Essentials Box',
    category: 'Bundles',
    tag: 'Save 15%',
    shortDescription:
      'Includes Red Chilli, Himalayan Pink Salt, Turmeric Powder, Kasuri Methi, and Coriander Powder—ideal for home kitchens and gifting.',
    fullDescription:
      'Everything a warm family kitchen reaches for every single day, curated in one export-ready matte keepsake box. Saves 15% over individual pouches and arrives sealed fresh whether delivered across Pakistan or abroad.',
    origin: 'Curated in Punjab, Pakistan',
    image: '/images/prod_essentials_box.jpg',
    purityNotes: [
      '5 full-size aroma-lock pouches curated for everyday cooking',
      'Red Chilli, Pink Salt, Haldi, Kasuri Methi & Dhaniya Powder',
      'Save 15% — ideal housewarming or family export gift box',
    ],
    grindNote: 'Export-grade double-sealed box packed fresh on order day',
    variants: [
      { label: 'Standard 5-Pouch Box', pricePkr: 3890, weightGrams: 2100 },
      { label: 'Family Deluxe Box', pricePkr: 6950, weightGrams: 4200 },
    ],
  },
];

export const SHIPPING_REGIONS: ShippingRegion[] = [
  {
    id: 'pakistan',
    tabLabel: 'Pakistan',
    regionName: 'Pakistan (Nationwide)',
    citiesLine:
      'Lahore, Karachi, Islamabad, Rawalpindi, Mianwali, Faisalabad, Multan, Peshawar & all cities',
    transitTime: '2–4 business days',
    courier: 'TCS / Leopards Express',
    ratePkr: 250,
    rateNote: 'Free on orders over PKR 1,000',
    freeThresholdPkr: FREE_PK_SHIPPING_THRESHOLD,
    acceptedPayments: 'COD · Bank Transfer · PAYFAST',
    paymentNote:
      'Cash on Delivery (COD), Bank Transfer, and PAYFAST (Pay via Debit/Credit/Wallet/Bank Account · Visa, Mastercard, UnionPay) accepted.',
  },
  {
    id: 'middle-east',
    tabLabel: 'Middle East',
    regionName: 'Middle East & GCC',
    citiesLine:
      'Dubai, Abu Dhabi, Sharjah, Riyadh, Jeddah, Doha, Muscat, Kuwait City & Manama',
    transitTime: '4–6 business days',
    courier: 'DHL Express Air',
    ratePkr: 3200,
    rateNote: 'Free express on orders over PKR 18,000',
    freeThresholdPkr: 18000,
    acceptedPayments: 'Card · Bank Wire · IBAN',
    paymentNote:
      'International Visa/Mastercard and IBAN wire accepted. Export customs sealed.',
  },
  {
    id: 'uk-europe',
    tabLabel: 'UK & Europe',
    regionName: 'United Kingdom & Europe',
    citiesLine:
      'London, Manchester, Birmingham, Glasgow, Paris, Berlin, Amsterdam & Dublin',
    transitTime: '5–7 business days',
    courier: 'DHL Express / FedEx',
    ratePkr: 4400,
    rateNote: 'Includes export food-grade heat sealing',
    freeThresholdPkr: 22000,
    acceptedPayments: 'Card · Bank Wire · IBAN',
    paymentNote:
      'Zero hidden handling fees; real-time airway tracking sent via WhatsApp & email.',
  },
  {
    id: 'usa-canada',
    tabLabel: 'USA & Canada',
    regionName: 'USA & Canada',
    citiesLine:
      'New York, Houston, Chicago, Dallas, Los Angeles, Toronto, Mississauga & Vancouver',
    transitTime: '6–8 business days',
    courier: 'DHL Express International',
    ratePkr: 5200,
    rateNote: 'Moisture-locked air-freight carton',
    freeThresholdPkr: 26000,
    acceptedPayments: 'Card · Bank Wire · IBAN',
    paymentNote:
      'Double-sealed aroma pouches engineered for long-haul North American transit.',
  },
  {
    id: 'asia-aus',
    tabLabel: 'Asia & Aus',
    regionName: 'Asia-Pacific & Australia',
    citiesLine:
      'Sydney, Melbourne, Auckland, Singapore, Kuala Lumpur, Tokyo & Hong Kong',
    transitTime: '6–9 business days',
    courier: 'DHL Express Air',
    ratePkr: 4800,
    rateNote: 'Biosecurity-compliant dry spice packing',
    freeThresholdPkr: 24000,
    acceptedPayments: 'Card · Bank Wire · IBAN',
    paymentNote:
      'Clear ingredient & origin labels attached for smooth customs clearance.',
  },
  {
    id: 'worldwide',
    tabLabel: 'Worldwide',
    regionName: '45+ Countries Worldwide',
    citiesLine:
      'Global air dispatch directly from our Punjab packing hub to your doorstep',
    transitTime: '7–12 business days',
    courier: 'DHL Express / FedEx',
    ratePkr: 5900,
    rateNote: 'Exact weight quote confirmed on WhatsApp if bulk',
    acceptedPayments: 'Card · Bank Wire · IBAN',
    paymentNote:
      'Family parcels, pantry restocks, and bulk restaurant export orders welcome.',
  },
];

export const TESTIMONIALS: (Testimonial & { rating: number; dateLabel: string })[] = [
  {
    id: 't1',
    rating: 5,
    dateLabel: 'December 2026',
    quote:
      '“After switching to Anshaal Naturals haldi and kasuri methi, my family immediately noticed the richer aroma in everyday curries. Our export parcel reached Manchester in six days completely intact.”',
    author: 'Sadia Kamran',
    location: 'Manchester, UK',
    productNote: 'Complete 5-Pouch Essentials Box',
  },
  {
    id: 't2',
    rating: 5,
    dateLabel: 'December 2026',
    quote:
      '“The matte pouches keep the pink salt and spices super fresh, and the Himalayan pink bath salt feels genuinely spa-grade. Ordering with PAYFAST took two minutes and reached Islamabad in 48 hours.”',
    author: 'Bilal Siddiqui',
    location: 'Islamabad, Pakistan',
    productNote: 'Pink Salt & Mineral Bath Salt',
  },
  {
    id: 't3',
    rating: 5,
    dateLabel: 'November 2026',
    quote:
      '“Finally a red chilli powder and turmeric with zero artificial color! You can smell the difference the second you open the pouch. Paying on delivery with COD made ordering effortless.”',
    author: 'Ayesha Tariq',
    location: 'Lahore, Pakistan',
    productNote: 'Turmeric Powder & Red Chilli',
  },
  {
    id: 't4',
    rating: 5,
    dateLabel: 'November 2026',
    quote:
      '“Ordered the Royal Garam Masala and Whole Aromatics Trio for our kitchen in Dubai. Everything arrived vacuum-sealed, super fragrant, and even better than what we bring back from Pakistan in suitcases.”',
    author: 'Usman Farooq',
    location: 'Dubai, UAE',
    productNote: 'Royal Garam Masala & Pantry Trio',
  },
  {
    id: 't5',
    rating: 5,
    dateLabel: 'October 2026',
    quote:
      '“I love the 50% off launch deal—bought two Essentials Boxes, one for myself and one as a housewarming gift for my sister. The black matte packaging looks genuinely luxury on the kitchen counter.”',
    author: 'Hina Mahmood',
    location: 'Karachi, Pakistan',
    productNote: 'Complete 5-Pouch Essentials Box',
  },
  {
    id: 't6',
    rating: 5,
    dateLabel: 'October 2026',
    quote:
      '“Cleanest cumin powder and black pepper I have bought online. Zero dust, rich natural aroma, and fast tracked DHL delivery to Toronto. I will definitely be restocking regularly.”',
    author: 'Zainab Raza',
    location: 'Toronto, Canada',
    productNote: 'Cumin Powder & Black Pepper',
  },
];

export const SAMPLE_ORDERS: PlacedOrder[] = [
  {
    orderId: 'AN-2026-1042',
    createdAt: '2026-12-19T10:15:00.000Z',
    customerName: 'Bilal Siddiqui',
    phone: '+92 321 5550192',
    email: 'bilal.s@example.com',
    address: 'House 14, Street 6, Sector F-10/2',
    city: 'Islamabad',
    postalCode: '44000',
    regionId: 'pakistan',
    regionName: 'Pakistan (Nationwide)',
    paymentMethod: 'payfast',
    currency: 'PKR',
    subtotalPkr: 3890,
    shippingPkr: 0,
    totalPkr: 3890,
    items: [
      {
        productId: 'complete-5-pouch-essentials-box',
        variantLabel: 'Standard 5-Pouch Box',
        unitPricePkr: 3890,
        name: 'Complete 5-Pouch Essentials Box',
        image: '/images/prod_essentials_box.jpg',
        origin: 'Curated in Punjab, Pakistan',
        quantity: 1,
      },
    ],
    statusStep: 2,
    courier: 'TCS Express',
    trackingCode: 'TCS-884120934',
  },
  {
    orderId: 'AN-2026-1041',
    createdAt: '2026-12-18T14:40:00.000Z',
    customerName: 'Ayesha Tariq',
    phone: '+92 300 5550148',
    email: 'ayesha.t@example.com',
    address: 'Block K, Gulberg II',
    city: 'Lahore',
    postalCode: '54660',
    regionId: 'pakistan',
    regionName: 'Pakistan (Nationwide)',
    paymentMethod: 'cod',
    currency: 'PKR',
    subtotalPkr: 1270,
    shippingPkr: 0,
    totalPkr: 1270,
    items: [
      {
        productId: 'turmeric-powder-haldi',
        variantLabel: '500g Pouch',
        unitPricePkr: 645,
        name: 'Turmeric Powder (Haldi)',
        image: '/images/prod_turmeric.jpg',
        origin: 'Kasur Organic Farms, Punjab',
        quantity: 1,
      },
      {
        productId: 'red-chilli-lal-mirch',
        variantLabel: '500g Pouch',
        unitPricePkr: 625,
        name: 'Red Chilli (Lal Mirch)',
        image: '/images/prod_red_chilli.jpg',
        origin: 'Kunri & Northern Valleys',
        quantity: 1,
      },
    ],
    statusStep: 3,
    courier: 'Leopards Express',
    trackingCode: 'LPD-772019412',
  },
  {
    orderId: 'AN-2026-1040',
    createdAt: '2026-12-15T09:20:00.000Z',
    customerName: 'Sadia Kamran',
    phone: '+44 7700 900412',
    email: 'sadia.k@example.com',
    address: '28 Wilmslow Road, Didsbury',
    city: 'Manchester',
    postalCode: 'M20 2RN',
    regionId: 'uk-europe',
    regionName: 'United Kingdom & Europe',
    paymentMethod: 'payfast',
    currency: 'GBP',
    subtotalPkr: 1895,
    shippingPkr: 4400,
    totalPkr: 6295,
    items: [
      {
        productId: 'homemade-royal-garam-masala',
        variantLabel: '300g Pouch',
        unitPricePkr: 825,
        name: 'Homemade Royal Garam Masala',
        image: '/images/prod_garam_masala.jpg',
        origin: 'Anshaal Kitchen, Small-Batch Crafted',
        quantity: 1,
      },
      {
        productId: 'kasuri-methi',
        variantLabel: '250g Pack',
        unitPricePkr: 475,
        name: 'Kasuri Methi (Fenugreek)',
        image: '/images/prod_kasuri_methi.jpg',
        origin: 'Kasur Fields, Punjab',
        quantity: 1,
      },
      {
        productId: 'himalayan-pink-salt',
        variantLabel: '1kg Pantry Pack',
        unitPricePkr: 595,
        name: 'Himalayan Pink Salt',
        image: '/images/prod_pink_salt.jpg',
        origin: 'Khewra Salt Range, Punjab',
        quantity: 1,
      },
    ],
    statusStep: 3,
    courier: 'DHL Express',
    trackingCode: 'DHL-559301847',
  },
];
