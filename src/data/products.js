const img = (id) => `/products/${id}.jpg`

const REVIEW_POOL = [
  {
    author: 'Dnyaneshwar Patil',
    rating: 5,
    title: 'Even better in person',
    body: 'The finish is beautiful and thoughtful — it feels like something I will keep for years. Shipping was quick and the packaging was entirely plastic-free.',
    date: '2026-11-08',
  },
  {
    author: 'Yash Patil',
    rating: 5,
    title: 'Quietly excellent',
    body: 'No gimmicks, just really well-considered details. It has earned a permanent spot in my daily routine.',
    date: '2026-10-21',
  },
  {
    author: 'Lokesh Chavan',
    rating: 4,
    title: 'Great quality, slight learning curve',
    body: 'Took a day or two to get used to, but the build quality is obvious. Would happily buy again.',
    date: '2026-09-30',
  },
  {
    author: 'Prajwal Pandilwar',
    rating: 5,
    title: 'Worth every penny',
    body: 'I compared a few options before choosing UrbanCart and I am glad I did. The materials feel premium without shouting about it.',
    date: '2026-09-12',
  },
  {
    author: 'Dnyaneshwar Patil',
    rating: 5,
    title: 'A daily favourite',
    body: 'Beautifully minimal and works exactly as described. The little details make it a joy to use.',
    date: '2026-08-26',
  },
  {
    author: 'Yash Patil',
    rating: 3,
    title: 'Solid, with room to improve',
    body: 'Overall I like it. The colour is slightly deeper than the photos, but the quality is there and support was helpful.',
    date: '2026-08-04',
  },
]

function reviewsFor(product) {
  const start = product.id % REVIEW_POOL.length
  return [0, 2, 4].map((offset, index) => ({
    id: `${product.id}-r${index + 1}`,
    ...REVIEW_POOL[(start + offset) % REVIEW_POOL.length],
  }))
}

function product(entry) {
  return { ...entry, reviews: reviewsFor(entry) }
}

/**
 * 25 realistic demo products. Images are local (public/products) so the
 * storefront works offline and never depends on a third-party image host.
 * All copy, brands and prices are fictional and for demonstration only.
 */
export const products = [
  product({
    id: 1,
    slug: 'halcyon-pro-headphones',
    name: 'Halcyon Pro Headphones',
    brand: 'UrbanCart',
    category: 'Audio',
    tagline: 'Adaptive noise cancelling with 40 hours of playtime',
    description:
      'Our flagship over-ear headphones pair memory-foam lambskin cushions with custom 40 mm drivers for a wide, unhurried soundstage. Adaptive noise cancelling reads your surroundings 200 times a second, while a machined aluminium yoke keeps the whole thing light enough to forget.',
    price: 6999,
    compareAtPrice: 8599,
    rating: 4.9,
    reviewCount: 1284,
    stock: 18,
    images: [img('1505740420928-5e560c06d30e'), img('1583394838336-acd977736f90')],
    colors: [
      { name: 'Midnight', hex: '#1c1c1e' },
      { name: 'Mist', hex: '#c9c7c1' },
    ],
    sizes: [],
    badge: 'bestseller',
    createdAt: '2026-08-14',
    features: [
      'Adaptive ANC with transparency mode',
      '40-hour battery · 5-min quick charge',
      'Multipoint Bluetooth 5.4 & USB-C audio',
    ],
    specs: {
      Drivers: '40 mm custom dynamic',
      Weight: '268 g',
      Codecs: 'LDAC, AAC, SBC',
      Warranty: '2 years',
    },
  }),
  product({
    id: 2,
    slug: 'auralis-buds-air',
    name: 'Auralis Buds Air',
    brand: 'Aural',
    category: 'Audio',
    tagline: 'Featherlight true-wireless earbuds for all-day listening',
    description:
      'Just 4.1 grams per bud, Buds Air disappear into your day. A vented acoustic chamber keeps bass tight without pressure, and the pebble-smooth case slips into a coin pocket. Six microphones isolate your voice on calls, even on a windy street.',
    price: 2999,
    compareAtPrice: 3599,
    rating: 4.7,
    reviewCount: 842,
    stock: 46,
    images: [img('1590658268037-6bf12165a8df')],
    colors: [{ name: 'Cloud', hex: '#f1f0ec' }],
    sizes: [],
    badge: null,
    createdAt: '2026-07-02',
    features: [
      '8 hours per charge · 32 with case',
      'IPX5 sweat and splash resistance',
      'Wireless charging case',
    ],
    specs: {
      Drivers: '11 mm dynamic',
      Weight: '4.1 g per bud',
      Battery: '8 h + 24 h',
      Warranty: '2 years',
    },
  }),
  product({
    id: 3,
    slug: 'sonnet-portable-speaker',
    name: 'Sonnet Portable Speaker',
    brand: 'Aural',
    category: 'Audio',
    tagline: 'Room-filling 360° sound in a take-anywhere form',
    description:
      'Two opposed passive radiators and a full-range driver fill the room from a speaker that fits in your palm. Wrapped in recycled acoustic mesh with a recycled aluminium grille, Sonnet is built to move from kitchen to balcony without missing a beat.',
    price: 2599,
    compareAtPrice: null,
    rating: 4.6,
    reviewCount: 368,
    stock: 37,
    images: [img('1545454675-3531b543be5d')],
    colors: [
      { name: 'Graphite', hex: '#2b2b2e' },
      { name: 'Forest', hex: '#3d5544' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-06-18',
    features: [
      '360° sound with dual passive radiators',
      '18-hour battery life',
      'IP67 dust and waterproof',
    ],
    specs: {
      Output: '30 W RMS',
      Weight: '690 g',
      Connectivity: 'Bluetooth 5.3',
      Warranty: '2 years',
    },
  }),
  product({
    id: 4,
    slug: 'auralis-buds-studio',
    name: 'Auralis Buds Studio',
    brand: 'Aural',
    category: 'Audio',
    tagline: 'Studio-tuned in-ears for people who notice the details',
    description:
      'Tuned with mastering engineers, Buds Studio reveal texture in familiar recordings without ever sounding clinical. A dual-driver array separates lows and highs, and the memory-wire ear hooks stay put through long sessions.',
    price: 3999,
    compareAtPrice: 4799,
    rating: 4.8,
    reviewCount: 214,
    stock: 22,
    images: [img('1606220588913-b3aacb4d2f46')],
    colors: [{ name: 'Onyx', hex: '#17171a' }],
    sizes: [],
    badge: 'limited',
    createdAt: '2026-09-05',
    features: [
      'Dual balanced-armature drivers',
      '12 hours per charge',
      'Three-size memory-foam tips',
    ],
    specs: {
      Drivers: 'Dual balanced armature',
      Weight: '5.6 g per bud',
      Battery: '12 h + 26 h',
      Warranty: '2 years',
    },
  }),
  product({
    id: 5,
    slug: 'meridian-automatic-watch',
    name: 'Meridian Automatic Watch',
    brand: 'Meridian',
    category: 'Wearables',
    tagline: 'A 38 mm automatic with a sapphire crystal and exhibition back',
    description:
      'Designed in Pune, Maharashtra and assembled in small batches, the Meridian pairs a 21-jewel automatic movement with a sunray-brushed dial and hand-finished case. It is a quiet companion - legible at a glance, satisfying up close.',
    price: 10399,
    compareAtPrice: 12199,
    rating: 4.9,
    reviewCount: 156,
    stock: 6,
    images: [img('1524805444758-089113d48a6d'), img('1523275335684-37898b6baf30')],
    colors: [
      { name: 'Espresso', hex: '#6b3f2a' },
      { name: 'Ivory', hex: '#e8e5df' },
    ],
    sizes: [],
    badge: 'limited',
    createdAt: '2026-05-22',
    features: [
      '38-hour power reserve',
      'Domed sapphire crystal',
      'Interchangeable Italian leather strap',
    ],
    specs: {
      Movement: 'Automatic, 21 jewels',
      Case: '38 mm brushed steel',
      'Water resistance': '5 ATM',
      Warranty: '3 years',
    },
  }),
  product({
    id: 6,
    slug: 'pulse-smartwatch',
    name: 'Pulse Smartwatch',
    brand: 'UrbanCart',
    category: 'Wearables',
    tagline: 'Recovery, movement and sleep insights on a bright AMOLED display',
    description:
      'Pulse turns a tangle of health data into one clear daily readiness score. Continuous heart-rate and HRV tracking, built-in dual-band GPS and a seven-day battery make it the rare smartwatch that works as hard on your rest days as you do.',
    price: 5999,
    compareAtPrice: 6999,
    rating: 4.7,
    reviewCount: 921,
    stock: 31,
    images: [img('1546868871-7041f2a55e12'), img('1579586337278-3befd40fd17a')],
    colors: [
      { name: 'Black', hex: '#1b1b1e' },
      { name: 'Chalk', hex: '#e9e7e2' },
    ],
    sizes: [
      { name: 'S/M', hex: '#000' },
      { name: 'M/L', hex: '#000' },
    ],
    badge: 'bestseller',
    createdAt: '2026-08-30',
    features: [
      '7-day battery life',
      'Dual-band GPS & offline maps',
      'Sleep, HRV and recovery insights',
    ],
    specs: {
      Display: '1.4" AMOLED, 2000 nits',
      Weight: '36 g',
      'Water resistance': '10 ATM',
      Warranty: '2 years',
    },
  }),
  product({
    id: 7,
    slug: 'halo-round-sunglasses',
    name: 'Halo Round Sunglasses',
    brand: 'Noct',
    category: 'Wearables',
    tagline: 'Polarised lenses in a featherweight bio-acetate frame',
    description:
      'A modern take on the round wire silhouette, cut from plant-based acetate and finished by hand. Category 3 polarised lenses block glare without dulling colour, and adjustable nose pads keep Halo comfortable from first light to last.',
    price: 2699,
    compareAtPrice: null,
    rating: 4.6,
    reviewCount: 97,
    stock: 28,
    images: [img('1511499767150-a48a237f0083'), img('1572635196237-14b3f281503f')],
    colors: [
      { name: 'Gold / Sage', hex: '#b49a62' },
      { name: 'Black / Smoke', hex: '#1b1b1b' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-12-05',
    features: [
      'Polarised, UV400 lenses',
      'Plant-based acetate frame',
      'Includes recycled felt case',
    ],
    specs: { Lens: 'Polarised CR-39', Frame: 'Bio-acetate', Width: '142 mm', Warranty: '1 year' },
  }),
  product({
    id: 8,
    slug: 'slate-mechanical-keyboard',
    name: 'Slate Mechanical Keyboard',
    brand: 'Kanso',
    category: 'Workspace',
    tagline: 'A compact 75% keyboard with hot-swap switches and a gasket mount',
    description:
      'Slate is the keyboard you stop thinking about. A gasket-mounted aluminium body softens every keystroke into a low, satisfying thock, while hot-swap sockets, double-shot PBT keycaps and tri-mode connectivity let you make it entirely your own.',
    price: 3799,
    compareAtPrice: 4399,
    rating: 4.8,
    reviewCount: 604,
    stock: 24,
    images: [img('1587829741301-dc798b83add3'), img('1618384887929-16ec33fab9ef')],
    colors: [
      { name: 'Fog', hex: '#e7e6e2' },
      { name: 'Graphite', hex: '#2c2c30' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-07-19',
    features: [
      'Gasket-mounted aluminium chassis',
      'Hot-swappable 5-pin switches',
      'Bluetooth, 2.4 GHz and USB-C',
    ],
    specs: { Layout: '75% · 82 keys', Weight: '1.1 kg', Battery: '4000 mAh', Warranty: '2 years' },
  }),
  product({
    id: 9,
    slug: 'glide-wireless-mouse',
    name: 'Glide Wireless Mouse',
    brand: 'Kanso',
    category: 'Workspace',
    tagline: 'Sculpted for long days: silent clicks, 90-day battery',
    description:
      'Glide follows the natural curve of your hand with a soft-touch shell and a 57° scroll wheel that feels almost magnetic. An 8,000 DPI optical sensor tracks on glass, and silent switches keep open-plan offices peaceful.',
    price: 1799,
    compareAtPrice: 2199,
    rating: 4.7,
    reviewCount: 512,
    stock: 58,
    images: [img('1527864550417-7fd91fc51a46'), img('1615663245857-ac93bb7c39e7')],
    colors: [
      { name: 'Stone', hex: '#d6d3cd' },
      { name: 'Ink', hex: '#202024' },
    ],
    sizes: [],
    badge: 'bestseller',
    createdAt: '2026-08-03',
    features: [
      'Silent main switches',
      'Works on glass · 8,000 DPI',
      'USB-C quick charge · 90-day battery',
    ],
    specs: {
      Sensor: 'Optical, 8,000 DPI',
      Weight: '88 g',
      Connectivity: 'Bluetooth / 2.4 GHz',
      Warranty: '2 years',
    },
  }),
  product({
    id: 10,
    slug: 'lumen-4k-display',
    name: 'Lumen 4K Display',
    brand: 'Kanso',
    category: 'Workspace',
    tagline: 'A 27-inch 4K canvas with true-to-life colour and a single cable',
    description:
      'Lumen brings a 98% DCI-P3 panel, factory calibration and a 90 W USB-C hub to a slim aluminium frame that almost disappears on your desk. One cable charges your laptop, carries video and connects your peripherals.',
    price: 13999,
    compareAtPrice: 15999,
    rating: 4.8,
    reviewCount: 233,
    stock: 9,
    images: [img('1527443224154-c4a3942d3acf'), img('1547082299-de196ea013d6')],
    colors: [{ name: 'Silver', hex: '#d9d9d6' }],
    sizes: [],
    badge: null,
    createdAt: '2026-06-27',
    features: [
      '27" 4K IPS panel · 98% DCI-P3',
      '90 W USB-C power delivery',
      'Built-in 3-port USB hub',
    ],
    specs: {
      Resolution: '3840 × 2160',
      Refresh: '60 Hz',
      Brightness: '500 nits',
      Warranty: '3 years',
    },
  }),
  product({
    id: 11,
    slug: 'arc-desk-lamp',
    name: 'Arc Desk Lamp',
    brand: 'Forma',
    category: 'Workspace',
    tagline: 'A powder-coated steel task light with stepless dimming',
    description:
      'Arc casts a focused, glare-free pool of light exactly where you need it. The weighted base stays put, the arm moves with one finger, and a high-CRI LED module renders colour faithfully for late-night sketching or reading.',
    price: 2399,
    compareAtPrice: null,
    rating: 4.7,
    reviewCount: 341,
    stock: 40,
    images: [img('1507473885765-e6ed057f782c')],
    colors: [
      { name: 'Graphite', hex: '#3a3d42' },
      { name: 'Bone', hex: '#e7e2d8' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-05-09',
    features: ['Stepless touch dimming', 'CRI 95 LED module', 'Powder-coated steel body'],
    specs: {
      Height: '42 cm',
      Output: '650 lumens',
      'Colour temp': '2700–5000 K',
      Warranty: '2 years',
    },
  }),
  product({
    id: 12,
    slug: 'field-notes-journal',
    name: 'Field Notes Journal',
    brand: 'Terra',
    category: 'Workspace',
    tagline: 'Lay-flat dotted pages for ideas that refuse to wait',
    description:
      'A linen-bound notebook with 192 pages of thick, fountain-pen-friendly paper. The binding opens completely flat, a ribbon marks your place and an elastic closure keeps loose thoughts together. Comes with a refillable brass pen.',
    price: 699,
    compareAtPrice: null,
    rating: 4.8,
    reviewCount: 189,
    stock: 120,
    images: [img('1531346878377-a5be20888e57'), img('1517842645767-c639042777db')],
    colors: [
      { name: 'Slate Linen', hex: '#585d63' },
      { name: 'Sand Linen', hex: '#c9b79c' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-04-16',
    features: [
      '192 lay-flat dotted pages',
      '120 gsm fountain-pen paper',
      'Refillable brass pen included',
    ],
    specs: {
      Size: 'A5 · 148 × 210 mm',
      Pages: '192',
      Paper: '120 gsm, FSC-certified',
      Origin: 'Portugal',
    },
  }),
  product({
    id: 13,
    slug: 'terra-ceramic-pour-over-set',
    name: 'Terra Ceramic Pour-Over Set',
    brand: 'Terra',
    category: 'Home',
    tagline: 'Hand-glazed dripper and carafe for a slower morning',
    description:
      'A stoneware dripper and 600 ml carafe, glazed by hand in small batches so no two sets are quite alike. The spiral ribs guide water evenly through your grounds for a clean, sweet cup — and the whole set is dishwasher safe.',
    price: 1699,
    compareAtPrice: 1999,
    rating: 4.9,
    reviewCount: 277,
    stock: 26,
    images: [img('1495474472287-4d71bcdd2085'), img('1511081692775-05d0f180a065')],
    colors: [
      { name: 'Oat', hex: '#ddd2c0' },
      { name: 'Moss', hex: '#7e8b6c' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-09-18',
    features: [
      'Hand-glazed stoneware',
      '600 ml carafe with cork collar',
      'Dishwasher safe · no paper filters needed',
    ],
    specs: {
      Capacity: '600 ml · 1–4 cups',
      Material: 'Stoneware + cork',
      Dimensions: '17 × 11 cm',
      Origin: 'Handmade in Portugal',
    },
  }),
  product({
    id: 14,
    slug: 'hearth-scented-candle',
    name: 'Hearth Scented Candle',
    brand: 'Terra',
    category: 'Home',
    tagline: 'Cedar, black fig and a little woodsmoke — 60 hours of calm',
    description:
      'Poured into a reusable amber glass vessel, Hearth layers warm cedar and fig leaf over a soft base of vetiver and smoke. Natural coconut-soy wax and a cotton wick give a clean, even burn from the first evening to the last.',
    price: 999,
    compareAtPrice: null,
    rating: 4.8,
    reviewCount: 412,
    stock: 74,
    images: [img('1603006905003-be475563bc59')],
    colors: [{ name: 'Amber', hex: '#9a5b2c' }],
    sizes: [
      { name: '220 g', hex: '#000' },
      { name: '420 g', hex: '#000' },
    ],
    badge: null,
    createdAt: '2026-09-20',
    features: [
      '60-hour burn time',
      'Coconut-soy wax · cotton wick',
      'Reusable hand-blown glass vessel',
    ],
    specs: {
      Weight: '220 g',
      'Burn time': 'Up to 60 hours',
      Notes: 'Fig, cedar, vetiver',
      Origin: 'Poured in small batches',
    },
  }),
  product({
    id: 15,
    slug: 'solace-lounge-chair',
    name: 'Solace Lounge Chair',
    brand: 'Forma',
    category: 'Home',
    tagline: 'A sculpted bouclé seat on solid oak legs',
    description:
      'With its gently flared back and deeply cushioned seat, Solace is the corner everyone gravitates toward. Upholstered in a soft, durable bouclé over a solid beech frame, it arrives fully assembled and ready for long conversations.',
    price: 12999,
    compareAtPrice: 14999,
    rating: 4.8,
    reviewCount: 88,
    stock: 4,
    images: [img('1567538096630-e0c55bd6374c')],
    colors: [
      { name: 'Ivory Bouclé', hex: '#e9e4da' },
      { name: 'Moss Bouclé', hex: '#78826a' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-03-28',
    features: [
      'Sculpted solid beech frame',
      'High-resilience foam and feather wrap',
      'Arrives fully assembled',
    ],
    specs: {
      Dimensions: '74 × 78 × 82 cm',
      'Seat height': '45 cm',
      Upholstery: 'Recycled bouclé',
      Warranty: '5 years',
    },
  }),
  product({
    id: 16,
    slug: 'forma-pendant-light',
    name: 'Forma Pendant Light',
    brand: 'Forma',
    category: 'Home',
    tagline: 'A powder-coated dome that flatters every room',
    description:
      'Forma is a modern classic: a perfectly proportioned dome that throws a warm, even glow over a dining table or kitchen island. The braided fabric cord is adjustable, and the shade is spun from a single sheet of steel.',
    price: 3199,
    compareAtPrice: 3799,
    rating: 4.7,
    reviewCount: 132,
    stock: 0,
    images: [img('1513506003901-1e6a229e2d15')],
    colors: [
      { name: 'Slate', hex: '#70757c' },
      { name: 'Chalk', hex: '#ece9e2' },
    ],
    sizes: [],
    badge: null,
    createdAt: '2026-11-10',
    features: [
      'Spun steel shade · powder-coated',
      'Adjustable 1.5 m braided cord',
      'Compatible with E27 smart bulbs',
    ],
    specs: {
      Diameter: '38 cm',
      Cord: '1.5 m, adjustable',
      Bulb: 'E27 · max 60 W (not included)',
      Warranty: '2 years',
    },
  }),
  product({
    id: 17,
    slug: 'ridge-insulated-bottle',
    name: 'Ridge Insulated Bottle',
    brand: 'Terra',
    category: 'Home',
    tagline: 'Cold for 24 hours, hot for 12 — in a slim, leakproof shell',
    description:
      'Double-wall vacuum insulation and a powder-coated finish that refuses to chip. Ridge holds 750 ml, fits standard cup holders and seals with a single twist, so it can live loose in your bag without a second thought.',
    price: 799,
    compareAtPrice: null,
    rating: 4.8,
    reviewCount: 726,
    stock: 96,
    images: [img('1602143407151-7111542de6e8')],
    colors: [
      { name: 'Forest', hex: '#49654c' },
      { name: 'Sand', hex: '#d8c9b4' },
      { name: 'Steel', hex: '#b9bcbf' },
    ],
    sizes: [
      { name: '500 ml', hex: '#000' },
      { name: '750 ml', hex: '#000' },
    ],
    badge: null,
    createdAt: '2026-05-30',
    features: ['24 h cold · 12 h hot', 'Leakproof twist lid', 'BPA-free, 18/8 stainless steel'],
    specs: {
      Capacity: '750 ml',
      Weight: '390 g',
      Material: '18/8 stainless steel',
      Care: 'Hand wash',
    },
  }),
  product({
    id: 18,
    slug: 'everyday-organic-tee',
    name: 'Everyday Organic Tee',
    brand: 'UrbanCart',
    category: 'Style',
    tagline: 'A perfectly weighted white tee in GOTS-certified organic cotton',
    description:
      'Cut from 220 gsm organic cotton with a slightly relaxed shoulder and a clean, ribbed collar that keeps its shape. Pre-washed for softness and pre-shrunk, so the fit you love on day one is the fit you get on day one hundred.',
    price: 899,
    compareAtPrice: null,
    rating: 4.8,
    reviewCount: 934,
    stock: 112,
    images: [img('1521572163474-6864f9cf17ab')],
    colors: [
      { name: 'Optic White', hex: '#f4f3ef' },
      { name: 'Ink', hex: '#1d1d20' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((name) => ({ name, hex: '#000' })),
    badge: 'bestseller',
    createdAt: '2026-04-02',
    features: [
      '220 gsm GOTS-certified organic cotton',
      'Pre-shrunk, garment-dyed',
      'Reinforced shoulder seams',
    ],
    specs: {
      Fit: 'Relaxed, true to size',
      Fabric: '100% organic cotton',
      Weight: '220 gsm',
      Care: 'Machine wash cold',
    },
  }),
  product({
    id: 19,
    slug: 'studio-heavyweight-hoodie',
    name: 'Studio Heavyweight Hoodie',
    brand: 'UrbanCart',
    category: 'Style',
    tagline: 'Brushed loopback fleece with a structured double-layer hood',
    description:
      'Our heavyweight hoodie is built like a favourite jacket: 420 gsm organic cotton fleece, ribbed cuffs that recover their shape and a hood that actually stands up. Garment-dyed in small batches for a deep, lived-in colour.',
    price: 1999,
    compareAtPrice: 2399,
    rating: 4.9,
    reviewCount: 521,
    stock: 44,
    images: [img('1556821840-3a63f95609a7')],
    colors: [
      { name: 'Heather Grey', hex: '#9a9da1' },
      { name: 'Faded Black', hex: '#2c2c2e' },
      { name: 'Oat', hex: '#d9cfbf' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((name) => ({ name, hex: '#000' })),
    badge: 'new',
    createdAt: '2026-10-28',
    features: [
      '420 gsm brushed organic fleece',
      'Double-layer structured hood',
      'Kangaroo pocket with hidden phone slip',
    ],
    specs: {
      Fit: 'Classic, slightly boxy',
      Fabric: '100% organic cotton',
      Weight: '420 gsm',
      Care: 'Machine wash cold',
    },
  }),
  product({
    id: 20,
    slug: 'shadow-boxy-tee',
    name: 'Shadow Boxy Tee',
    brand: 'UrbanCart',
    category: 'Style',
    tagline: 'A boxy, dropped-shoulder tee with a washed black finish',
    description:
      'Wider through the body and shorter in the length, Shadow is the tee you reach for when you want a little more shape. The garment-washed finish feels broken-in from the first wear, and the chest print is subtle enough to pair with anything.',
    price: 999,
    compareAtPrice: null,
    rating: 4.7,
    reviewCount: 287,
    stock: 63,
    images: [img('1583743814966-8936f5b7be1a')],
    colors: [{ name: 'Washed Black', hex: '#232325' }],
    sizes: ['S', 'M', 'L', 'XL'].map((name) => ({ name, hex: '#000' })),
    badge: null,
    createdAt: '2026-08-22',
    features: [
      '240 gsm combed organic cotton',
      'Boxy fit with dropped shoulders',
      'Water-based, low-impact print',
    ],
    specs: {
      Fit: 'Boxy, size down for a closer fit',
      Fabric: '100% organic cotton',
      Weight: '240 gsm',
      Care: 'Machine wash cold, inside out',
    },
  }),
  product({
    id: 21,
    slug: 'terra-canvas-backpack',
    name: 'Terra Canvas Backpack',
    brand: 'Terra',
    category: 'Style',
    tagline: 'A 20 L everyday pack in weather-resistant recycled canvas',
    description:
      'Terra keeps your essentials organised without over-engineering them: a padded 16-inch laptop sleeve, a quick-grab top pocket and a water-bottle pocket that actually fits a 750 ml bottle. The waxed recycled canvas softens and ages beautifully.',
    price: 2799,
    compareAtPrice: 3199,
    rating: 4.8,
    reviewCount: 395,
    stock: 35,
    images: [img('1553062407-98eeb64c6a62'), img('1622560480605-d83c853bc5c3')],
    colors: [
      { name: 'Midnight Navy', hex: '#27344b' },
      { name: 'Dusty Rose', hex: '#b9746b' },
    ],
    sizes: [],
    badge: 'bestseller',
    createdAt: '2026-07-27',
    features: [
      'Padded 16" laptop sleeve',
      'Water-repellent recycled canvas',
      'Luggage pass-through strap',
    ],
    specs: {
      Capacity: '20 L',
      Weight: '780 g',
      Material: 'Recycled waxed canvas',
      Warranty: 'Lifetime repair',
    },
  }),
  product({
    id: 22,
    slug: 'trail-leather-trim-backpack',
    name: 'Trail Leather-Trim Backpack',
    brand: 'Terra',
    category: 'Style',
    tagline: 'A structured 24 L pack with vegetable-tanned leather details',
    description:
      'Trail is the pack for people who carry their office with them. A clamshell opening reveals a thoughtfully divided interior, while vegetable-tanned leather straps and solid brass hardware get better looking with every trip.',
    price: 4299,
    compareAtPrice: 4899,
    rating: 4.8,
    reviewCount: 141,
    stock: 14,
    images: [img('1547949003-9792a18a2601')],
    colors: [
      { name: 'Charcoal / Tan', hex: '#3c3c3e' },
      { name: 'Olive / Tan', hex: '#4f5545' },
    ],
    sizes: [],
    badge: 'new',
    createdAt: '2026-11-22',
    features: [
      'Clamshell opening with 3 compartments',
      'Vegetable-tanned leather trim',
      'Fits 16" laptop + 11" tablet',
    ],
    specs: {
      Capacity: '24 L',
      Weight: '1.05 kg',
      Material: 'Recycled poly canvas + leather',
      Warranty: 'Lifetime repair',
    },
  }),
  product({
    id: 23,
    slug: 'drift-suede-runner',
    name: 'Drift Suede Runner',
    brand: 'Noct',
    category: 'Style',
    tagline: 'A lightweight everyday trainer with a cork-blend footbed',
    description:
      'Drift pairs a soft suede and recycled mesh upper with a responsive, plant-based foam midsole. The cork-blend footbed moulds to your step, while a durable rubber outsole grips wet city pavement without a second look.',
    price: 2899,
    compareAtPrice: 3399,
    rating: 4.6,
    reviewCount: 208,
    stock: 21,
    images: [img('1560343090-f0409e92791a')],
    colors: [
      { name: 'Teal / Tan', hex: '#2f6f6c' },
      { name: 'Olive / Gum', hex: '#6f7355' },
    ],
    sizes: ['7', '8', '9', '10', '11', '12', '13'].map((name) => ({ name, hex: '#000' })),
    badge: null,
    createdAt: '2026-06-08',
    features: [
      'Plant-based responsive foam midsole',
      'Cork-blend moulding footbed',
      'Recycled mesh lining',
    ],
    specs: {
      Upper: 'Suede + recycled mesh',
      Weight: '255 g (US 9)',
      Drop: '8 mm',
      Fit: 'True to size',
    },
  }),
  product({
    id: 24,
    slug: 'flow-cork-yoga-mat',
    name: 'Flow Cork Yoga Mat',
    brand: 'UrbanCart',
    category: 'Wellness',
    tagline: 'Naturally grippy cork over a cushioning natural-rubber base',
    description:
      'Cork gets grippier as you warm up, which makes Flow a steady surface for everything from slow stretches to sweaty vinyasa. The natural rubber base grips hardwood and tile, and the whole mat is biodegradable at the end of its long life.',
    price: 1599,
    compareAtPrice: null,
    rating: 4.7,
    reviewCount: 264,
    stock: 52,
    images: [img('1544367567-0f2fcb009e0b'), img('1592432678016-e910b452f9a2')],
    colors: [{ name: 'Natural Cork', hex: '#b58d61' }],
    sizes: [
      { name: 'Standard · 5 mm', hex: '#000' },
      { name: 'Long · 5 mm', hex: '#000' },
    ],
    badge: null,
    createdAt: '2026-05-14',
    features: [
      'Naturally antimicrobial cork surface',
      'Natural rubber non-slip base',
      'Biodegradable and plastic-free',
    ],
    specs: {
      Dimensions: '183 × 66 cm',
      Thickness: '5 mm',
      Weight: '2.3 kg',
      Material: 'Cork + natural rubber',
    },
  }),
  product({
    id: 25,
    slug: 'balance-dumbbell-set',
    name: 'Balance Dumbbell Set',
    brand: 'Forma',
    category: 'Wellness',
    tagline: 'A space-saving pair with knurled steel handles and a walnut cradle',
    description:
      'Everything you need for a thoughtful home strength routine: a pair of 8 kg dumbbells with a comfortable knurled grip and a solid walnut cradle that keeps them tidy between sessions. The matte powder coat protects floors and feels good in the hand.',
    price: 3299,
    compareAtPrice: 3799,
    rating: 4.8,
    reviewCount: 112,
    stock: 17,
    images: [img('1517836357463-d25dfeac3438'), img('1583454110551-21f2fa2afe61')],
    colors: [{ name: 'Graphite / Walnut', hex: '#34363a' }],
    sizes: [
      { name: '2 × 6 kg', hex: '#000' },
      { name: '2 × 8 kg', hex: '#000' },
      { name: '2 × 10 kg', hex: '#000' },
    ],
    badge: null,
    createdAt: '2026-10-15',
    features: [
      'Solid walnut storage cradle',
      'Diamond-knurled steel handles',
      'Floor-friendly matte powder coat',
    ],
    specs: {
      Weight: '2 × 8 kg (shown)',
      Handle: '32 mm knurled steel',
      Finish: 'Matte powder coat',
      Warranty: '5 years',
    },
  }),
]

export const categories = [
  {
    name: 'Audio',
    slug: 'Audio',
    description: 'Headphones, earbuds and speakers tuned for everyday listening.',
    image: img('1505740420928-5e560c06d30e'),
  },
  {
    name: 'Wearables',
    slug: 'Wearables',
    description: 'Watches, smartwatches and eyewear that quietly do more.',
    image: img('1546868871-7041f2a55e12'),
  },
  {
    name: 'Workspace',
    slug: 'Workspace',
    description: 'Tools for focus, from the desk up.',
    image: img('1587829741301-dc798b83add3'),
  },
  {
    name: 'Home',
    slug: 'Home',
    description: 'Objects that make everyday rituals feel considered.',
    image: img('1567538096630-e0c55bd6374c'),
  },
  {
    name: 'Style',
    slug: 'Style',
    description: 'Wearables for the everyday, made to last beyond the season.',
    image: img('1556821840-3a63f95609a7'),
  },
  {
    name: 'Wellness',
    slug: 'Wellness',
    description: 'Simple, beautiful essentials for moving and recovering well.',
    image: img('1544367567-0f2fcb009e0b'),
  },
]

export const brands = [...new Set(products.map((item) => item.brand))].sort()
export const categoriesList = categories.map((category) => category.name)

export function getProductById(id) {
  return products.find((item) => item.id === Number(id))
}

export function getProductBySlug(slug) {
  return products.find((item) => item.slug === slug)
}

export function getProductsByCategory(category) {
  return products.filter((item) => item.category === category)
}

export function getFeaturedProducts(limit = 4) {
  return [...products]
    .sort((a, b) => b.rating * 1000 + b.reviewCount - (a.rating * 1000 + a.reviewCount))
    .slice(0, limit)
}

export function getBestsellers(limit = 4) {
  return [...products].filter((item) => item.badge === 'bestseller').slice(0, limit)
}

export function getNewArrivals(limit = 4) {
  return [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit)
}

export function getTrendingProducts(limit = 4) {
  return [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, limit)
}

export function getCategoryCounts() {
  return categoriesList.reduce((counts, category) => {
    counts[category] = products.filter((item) => item.category === category).length
    return counts
  }, {})
}
