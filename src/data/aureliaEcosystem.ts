import { VERIFIED_LOCAL_ASSETS } from '@/lib/assets'
import { MallFloorCode } from './mallCanonical'

export interface FictionalMaison {
  slug: string
  mappedHotspotId: string
  name: string
  monogram: string
  category: 'FASHION' | 'FOOTWEAR' | 'ELECTRONICS' | 'BEAUTY' | 'JEWELLERY' | 'DINING' | 'ENTERTAINMENT' | 'SERVICE'
  floorId: MallFloorCode
  wing: string
  suiteNumber: string
  tagline: string
  description: string
  hours: string
  exteriorImage: string
  interiorImage: string
  departments: string[]
  priceRangeLabel: string
  isDemoBrand: true
}

export interface ProductGalleryImage {
  url: string
  label: string
  angle: 'Front' | 'Three-Quarter' | 'Detail' | 'Interior' | 'Studio'
  colorVariant?: string
}

export interface EditorialProduct {
  id: string
  slug: string
  name: string
  brand: string
  storeSlug: string
  storeId: string
  category: string
  collection: string
  price: number
  mrp: number
  discountPercent: number
  description: string
  material: string
  careInstructions: string
  sizes: string[]
  colors: { name: string; hex: string }[]
  specs: Record<string, string>
  gallery: ProductGalleryImage[]
  stockCount: number
  floorLabel: string
}

export interface StudioGarmentItem {
  id: string
  slot: 'outerwear' | 'top' | 'bottom' | 'footwear'
  name: string
  brand: string
  price: number
  color: string
  material: string
  productSlug?: string
}

export interface StudioLookPreset {
  id: string
  title: string
  gender: 'male' | 'female'
  buildLabel: string
  styleTag: string
  modelImage: string
  detailImage?: string
  garments: StudioGarmentItem[]
  totalPrice: number
  description: string
}

export const FICTIONAL_MAISONS: FictionalMaison[] = [
  {
    slug: 'halden-and-rue',
    mappedHotspotId: 'zara-flagship',
    name: 'Halden & Rue',
    monogram: 'H&R',
    category: 'FASHION',
    floorId: '2',
    wing: 'West Wing',
    suiteNumber: '2-301',
    tagline: 'Architectural silhouettes crafted in fine virgin wool and mulberry silk.',
    description:
      'Halden & Rue presents contemporary tailoring and minimalist outerwear designed for effortless drape, clean geometry, and year-round versatility.',
    hours: '10:30 AM – 10:00 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.atriumPanorama,
    interiorImage: VERIFIED_LOCAL_ASSETS.fashionAtelier,
    departments: ['Tailored Outerwear', 'Eveningwear', 'Knitwear', 'Leather Accessories'],
    priceRangeLabel: '₹2,499 – ₹24,999',
    isDemoBrand: true,
  },
  {
    slug: 'veyron-atelier',
    mappedHotspotId: 'tommy-hilfiger',
    name: 'Veyron Atelier',
    monogram: 'VA',
    category: 'FASHION',
    floorId: '2',
    wing: 'Central Atrium',
    suiteNumber: '2-300',
    tagline: 'Precision menswear tailoring, suede overshirts, and structured blazers.',
    description:
      'Veyron Atelier combines Italian milled suiting cloths with quiet-luxury menswear proportions, offering bespoke sleeve fitting in-store.',
    hours: '10:30 AM – 10:00 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.fashionAtelier,
    interiorImage: VERIFIED_LOCAL_ASSETS.studioMaleObsidian,
    departments: ['Blazers & Suiting', 'Fine Knitwear', 'Selvedge Denim', 'Chelsea Footwear'],
    priceRangeLabel: '₹1,999 – ₹18,999',
    isDemoBrand: true,
  },
  {
    slug: 'maison-elvara',
    mappedHotspotId: 'hm-flagship',
    name: 'Maison Elvara',
    monogram: 'ME',
    category: 'FASHION',
    floorId: '2',
    wing: 'West Wing',
    suiteNumber: '2-302',
    tagline: 'Fluid womenswear, draped silk separates, and trench tailoring.',
    description:
      'Maison Elvara explores warm ivory, champagne, and obsidian tones across structured trench coats, silk blouses, and wide-leg trousers.',
    hours: '10:30 AM – 10:00 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.fashionAtelier,
    interiorImage: VERIFIED_LOCAL_ASSETS.studioFemaleChampagne,
    departments: ['Trench Coats', 'Silk Blouses', 'Tailored Trousers', 'Velvet Jackets'],
    priceRangeLabel: '₹2,199 – ₹21,500',
    isDemoBrand: true,
  },
  {
    slug: 'axiom-technologies',
    mappedHotspotId: 'apple-flagship',
    name: 'AXIOM Technologies',
    monogram: 'AX',
    category: 'ELECTRONICS',
    floorId: '1',
    wing: 'North Wing',
    suiteNumber: '1-201',
    tagline: 'Flagship computing, spatial acoustics, and personal hardware.',
    description:
      'A serene titanium-and-oak technology showroom showcasing precision ultrabooks, flagship smartphones, and studio-grade acoustic hardware.',
    hours: '10:00 AM – 10:00 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.atriumPanorama,
    interiorImage: VERIFIED_LOCAL_ASSETS.electronicsPavilion,
    departments: ['Smartphones', 'Ultrabooks', 'Spatial Audio', 'Wearables'],
    priceRangeLabel: '₹14,999 – ₹1,54,900',
    isDemoBrand: true,
  },
  {
    slug: 'elan-beauty',
    mappedHotspotId: 'sephora-flagship',
    name: 'ÉLAN Beauty',
    monogram: 'ÉB',
    category: 'BEAUTY',
    floorId: '2',
    wing: 'East Wing',
    suiteNumber: '2-305',
    tagline: 'Botanical skincare, fine fragrance, and bespoke shade artistry.',
    description:
      'ÉLAN Beauty houses curated skincare formulations, fine glass perfumery, and private color-matching consultation counters.',
    hours: '10:30 AM – 10:00 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.highJewellery,
    interiorImage: VERIFIED_LOCAL_ASSETS.highJewellery,
    departments: ['Skincare', 'Fine Fragrance', 'Complexion', 'Lip & Eye'],
    priceRangeLabel: '₹1,250 – ₹13,500',
    isDemoBrand: true,
  },
  {
    slug: 'aurelis-fine-jewellery',
    mappedHotspotId: 'nykaa-luxe',
    name: 'Aurelis Fine Jewellery',
    monogram: 'AFJ',
    category: 'JEWELLERY',
    floorId: '2',
    wing: 'East Wing',
    suiteNumber: '2-306',
    tagline: 'Architectural gold, diamond settings, and contemporary heirlooms.',
    description:
      'Displayed inside velvet-lined bronze vitrines, Aurelis Fine Jewellery presents minimalist collars, solitaire rings, and sculpted cuffs.',
    hours: '11:00 AM – 09:30 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.highJewellery,
    interiorImage: VERIFIED_LOCAL_ASSETS.highJewellery,
    departments: ['Collars & Necklaces', 'Rings', 'Bracelets', 'Timepieces'],
    priceRangeLabel: '₹18,500 – ₹1,85,000',
    isDemoBrand: true,
  },
  {
    slug: 'the-ivory-table',
    mappedHotspotId: 'atrium-cafe',
    name: 'The Ivory Table',
    monogram: 'IT',
    category: 'DINING',
    floorId: '3',
    wing: 'West Wing',
    suiteNumber: '3-410',
    tagline: 'Modern architectural dining overlooking the circular glass atrium.',
    description:
      'Candlelit marble tables, seasonal plant-forward plates, wood-fired specialties, and single-origin pour-over pairings.',
    hours: '12:00 PM – 11:30 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.fineDining,
    interiorImage: VERIFIED_LOCAL_ASSETS.fineDining,
    departments: ['Small Plates', 'Artisan Mains', 'Desserts', 'Reserve Beverages'],
    priceRangeLabel: '₹295 – ₹1,499 per dish',
    isDemoBrand: true,
  },
  {
    slug: 'aurelia-cine',
    mappedHotspotId: 'pvr-cinemas',
    name: 'AURELIA CINÉ',
    monogram: 'AC',
    category: 'ENTERTAINMENT',
    floorId: '3',
    wing: 'Central Atrium',
    suiteNumber: '3-400',
    tagline: 'Laser IMAX projection, Dolby Atmos acoustics, and leather recliners.',
    description:
      'Four private auditoriums designed for architectural clarity, acoustic warmth, and effortless seat reservation.',
    hours: '09:30 AM – 01:00 AM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.cinemaLounge,
    interiorImage: VERIFIED_LOCAL_ASSETS.cinemaLounge,
    departments: ['IMAX Laser', 'Dolby Atmos', 'Insignia Recliners'],
    priceRangeLabel: '₹280 – ₹780 per ticket',
    isDemoBrand: true,
  },
  {
    slug: 'nexus-arena',
    mappedHotspotId: 'game-zone',
    name: 'NEXUS Arena',
    monogram: 'NX',
    category: 'ENTERTAINMENT',
    floorId: '3',
    wing: 'East Wing',
    suiteNumber: '3-401',
    tagline: 'Motion racing cockpits, VR immersion pods, and boutique bowling.',
    description:
      'Carbon-fiber simulator cockpits, private multiplayer pods, and scheduled timed sessions with zero waiting.',
    hours: '11:00 AM – 11:30 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.gamingArena,
    interiorImage: VERIFIED_LOCAL_ASSETS.gamingArena,
    departments: ['Motion Simulators', 'VR Escape Pods', 'Boutique Bowling'],
    priceRangeLabel: '₹500 – ₹1,200 per session',
    isDemoBrand: true,
  },
  {
    slug: 'valere-travel',
    mappedHotspotId: 'porter-luggage-vault',
    name: 'Valère Travel & Vault',
    monogram: 'VT',
    category: 'SERVICE',
    floorId: 'P2',
    wing: 'Central Atrium',
    suiteNumber: 'P2-V02',
    tagline: 'Climate-monitored subterranean luggage lockers and valet concierge.',
    description:
      'Hands-free shopping parcel holding, biometric luggage lockers, and direct porter transfer to your parked vehicle.',
    hours: '08:00 AM – 11:30 PM',
    exteriorImage: VERIFIED_LOCAL_ASSETS.valetBasement,
    interiorImage: VERIFIED_LOCAL_ASSETS.valetBasement,
    departments: ['Valet Dispatch', 'EV Supercharging', 'Luggage Lockers'],
    priceRangeLabel: '₹150 – ₹999 per service',
    isDemoBrand: true,
  },
]

/**
 * Curated multi-angle editorial products with genuine matching imagery.
 */
export const EDITORIAL_PRODUCTS: EditorialProduct[] = [
  {
    id: 'ed-obsidian-blazer',
    slug: 'obsidian-virgin-wool-tailored-blazer',
    name: 'Obsidian Virgin Wool Tailored Blazer',
    brand: 'Veyron Atelier',
    storeSlug: 'veyron-atelier',
    storeId: 'tommy-hilfiger',
    category: 'FASHION',
    collection: 'Autumn / Winter Tailoring',
    price: 8999,
    mrp: 10999,
    discountPercent: 18,
    description:
      'Single-breasted tailored blazer cut from 100% Super 120s obsidian virgin wool twill. Finished with hand-picked notch lapels, genuine marbled horn buttons, and breathable cupro lining.',
    material: '100% Super 120s Virgin Wool Twill · Lining: 100% Bemberg Cupro',
    careInstructions: 'Specialist dry clean only. Steam lightly on reverse; store on wide cedar hanger.',
    sizes: ['38R', '40R', '42R', '44R'],
    colors: [
      { name: 'Obsidian Black', hex: '#141418' },
      { name: 'Charcoal Slate', hex: '#2d2f36' },
    ],
    specs: {
      Fit: 'Structured Tailored Silhouette',
      Lapel: 'Notched with Hand Pick-Stitching',
      Closure: 'Two Marbled Horn Buttons',
      Origin: 'Crafted for Veyron Atelier',
    },
    gallery: [
      {
        url: VERIFIED_LOCAL_ASSETS.studioMaleObsidian,
        label: 'Full-Body Studio Fit',
        angle: 'Front',
        colorVariant: 'Obsidian Black',
      },
      {
        url: VERIFIED_LOCAL_ASSETS.blazerFabricDetail,
        label: 'Notch Lapel, Pick-Stitching & Horn Button Macro',
        angle: 'Detail',
        colorVariant: 'Obsidian Black',
      },
      {
        url: VERIFIED_LOCAL_ASSETS.fashionAtelier,
        label: 'In-Boutique Presentation',
        angle: 'Interior',
        colorVariant: 'Charcoal Slate',
      },
    ],
    stockCount: 14,
    floorLabel: 'Level 2 · Suite 2-300',
  },
  {
    id: 'ed-champagne-trench',
    slug: 'champagne-silk-wool-trench-coat',
    name: 'Champagne Silk-Wool Structured Trench',
    brand: 'Maison Elvara',
    storeSlug: 'maison-elvara',
    storeId: 'hm-flagship',
    category: 'FASHION',
    collection: 'Editorial Outerwear',
    price: 11499,
    mrp: 12999,
    discountPercent: 12,
    description:
      'Longline structured trench coat woven from brushed silk-wool gabardine in warm champagne beige. Detailed with storm welt tabs, adjustable cuff buckles, and deep slanted pockets.',
    material: '78% Virgin Wool, 22% Mulberry Silk Gabardine',
    careInstructions: 'Dry clean only. Do not bleach or tumble dry.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Champagne Beige', hex: '#d4c3a3' }],
    specs: {
      Length: 'Below-Knee Architectural Cut',
      Collar: 'Convertible Storm Collar',
      Lining: 'Full Satin Twill',
      Collection: 'Maison Elvara Runway',
    },
    gallery: [
      {
        url: VERIFIED_LOCAL_ASSETS.studioFemaleChampagne,
        label: 'Full-Length Model Silhouette',
        angle: 'Front',
        colorVariant: 'Champagne Beige',
      },
      {
        url: VERIFIED_LOCAL_ASSETS.fashionAtelier,
        label: 'Boutique Gallery Display',
        angle: 'Interior',
        colorVariant: 'Champagne Beige',
      },
    ],
    stockCount: 9,
    floorLabel: 'Level 2 · Suite 2-302',
  },
  {
    id: 'ed-velvet-evening-jacket',
    slug: 'obsidian-velvet-double-breasted-jacket',
    name: 'Obsidian Velvet Evening Jacket',
    brand: 'Halden & Rue',
    storeSlug: 'halden-and-rue',
    storeId: 'zara-flagship',
    category: 'FASHION',
    collection: 'Evening Capsule',
    price: 7499,
    mrp: 8999,
    discountPercent: 17,
    description:
      'Tailored black velvet evening jacket paired effortlessly over silk camisoles and wide-leg ivory trousers. Crisp shoulder line with satin-covered buttons.',
    material: '82% Viscose, 18% Silk Pile Velvet',
    careInstructions: 'Gentle dry clean only. Brush velvet pile vertically with soft garment brush.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [{ name: 'Midnight Obsidian', hex: '#0d0d11' }],
    specs: {
      Silhouette: 'Boxy Tailored Fit',
      Finish: 'Silk-Blend Velvet',
      Buttons: 'Satin-Wrapped',
    },
    gallery: [
      {
        url: VERIFIED_LOCAL_ASSETS.studioFemaleObsidian,
        label: 'Editorial Evening Look',
        angle: 'Front',
        colorVariant: 'Midnight Obsidian',
      },
      {
        url: VERIFIED_LOCAL_ASSETS.blazerFabricDetail,
        label: 'Tailored Seam & Button Craft',
        angle: 'Detail',
        colorVariant: 'Midnight Obsidian',
      },
    ],
    stockCount: 18,
    floorLabel: 'Level 2 · Suite 2-301',
  },
  {
    id: 'ed-suede-overshirt',
    slug: 'espresso-suede-architectural-overshirt',
    name: 'Espresso Suede Architectural Overshirt',
    brand: 'Veyron Atelier',
    storeSlug: 'veyron-atelier',
    storeId: 'tommy-hilfiger',
    category: 'FASHION',
    collection: 'Contemporary Casual',
    price: 6499,
    mrp: 7499,
    discountPercent: 13,
    description:
      'Supple charcoal-espresso split suede overshirt cut for layered urban dressing over heavyweight cotton crew tees and raw selvedge denim.',
    material: '100% Calf Split Suede · Matte Snap Hardware',
    careInstructions: 'Specialist leather & suede clean only. Protect from heavy rain.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Charcoal Espresso', hex: '#38302c' }],
    specs: {
      Weight: 'Midweight All-Season Layer',
      Pockets: 'Dual Concealed Chest Pockets',
      Hardware: 'Brushed Gunmetal Snaps',
    },
    gallery: [
      {
        url: VERIFIED_LOCAL_ASSETS.studioMaleCasual,
        label: 'Full-Body Casual Styling',
        angle: 'Front',
        colorVariant: 'Charcoal Espresso',
      },
      {
        url: VERIFIED_LOCAL_ASSETS.fashionAtelier,
        label: 'Atelier Collection Context',
        angle: 'Interior',
        colorVariant: 'Charcoal Espresso',
      },
    ],
    stockCount: 11,
    floorLabel: 'Level 2 · Suite 2-300',
  },
  {
    id: 'ed-elara-sapphire-collar',
    slug: 'elara-diamond-sapphire-collar',
    name: 'Elara Diamond & Sapphire Collar',
    brand: 'Aurelis Fine Jewellery',
    storeSlug: 'aurelis-fine-jewellery',
    storeId: 'nykaa-luxe',
    category: 'JEWELLERY',
    collection: 'High Jewellery Salon',
    price: 165000,
    mrp: 185000,
    discountPercent: 11,
    description:
      'Sculpted white-gold collar set with pear-cut and cushion royal blue stones framed by brilliant-cut accent stones in an articulated gallery setting.',
    material: '18K White Gold Alloy · Articulated Claw Setting',
    careInstructions: 'Wipe gently with microfiber polishing cloth; store flat in velvet-lined case.',
    sizes: ['16 in', '17 in'],
    colors: [{ name: 'Platinum White / Sapphire Blue', hex: '#1e3a8a' }],
    specs: {
      Metal: '18K White Gold Finish',
      Setting: 'Articulated Gallery Prong',
      Clasp: 'Concealed Box Lock with Safety Catch',
    },
    gallery: [
      {
        url: VERIFIED_LOCAL_ASSETS.highJewellery,
        label: 'Vitrine Display Showcase',
        angle: 'Front',
      },
    ],
    stockCount: 2,
    floorLabel: 'Level 2 · Suite 2-306',
  },
]

/**
 * Virtual Fashion Studio — Supported Model Looks & Exact Garment Breakdowns.
 * Every preset pairs a genuine photorealistic studio photograph with itemized pricing.
 */
export const STUDIO_LOOK_PRESETS: StudioLookPreset[] = [
  {
    id: 'look-male-tailored',
    title: 'Obsidian Executive Tailoring',
    gender: 'male',
    buildLabel: 'Tailored Frame (184 cm)',
    styleTag: 'Formal & Tailored',
    modelImage: VERIFIED_LOCAL_ASSETS.studioMaleObsidian,
    detailImage: VERIFIED_LOCAL_ASSETS.blazerFabricDetail,
    description:
      'Structured Super 120s obsidian blazer paired over a fine-gauge ivory mock-neck knit, pleated charcoal wool trousers, and wholecut leather Chelsea boots.',
    garments: [
      {
        id: 'g-m1-blazer',
        slot: 'outerwear',
        name: 'Obsidian Virgin Wool Tailored Blazer',
        brand: 'Veyron Atelier',
        price: 8999,
        color: 'Obsidian Black',
        material: '100% Super 120s Virgin Wool',
        productSlug: 'obsidian-virgin-wool-tailored-blazer',
      },
      {
        id: 'g-m1-knit',
        slot: 'top',
        name: 'Ivory Merino Fine-Gauge Mock-Neck',
        brand: 'Halden & Rue',
        price: 2799,
        color: 'Warm Ivory',
        material: '100% Extra-Fine Merino Wool',
      },
      {
        id: 'g-m1-trousers',
        slot: 'bottom',
        name: 'Charcoal Pleated Wool Trousers',
        brand: 'Veyron Atelier',
        price: 3899,
        color: 'Deep Charcoal',
        material: 'Wool-Elastane Tropical Twill',
      },
      {
        id: 'g-m1-boots',
        slot: 'footwear',
        name: 'Wholecut Calfskin Chelsea Boots',
        brand: 'Velmora',
        price: 6499,
        color: 'Jet Black',
        material: 'Full-Grain Box Calfskin',
      },
    ],
    totalPrice: 22196,
  },
  {
    id: 'look-male-casual',
    title: 'Espresso Suede Urban Layer',
    gender: 'male',
    buildLabel: 'Athletic Frame (182 cm)',
    styleTag: 'Smart Casual',
    modelImage: VERIFIED_LOCAL_ASSETS.studioMaleCasual,
    description:
      'Relaxed luxury weekend capsule combining an espresso suede overshirt, heavyweight combed cotton crew tee, raw indigo denim, and minimal ivory leather sneakers.',
    garments: [
      {
        id: 'g-m2-overshirt',
        slot: 'outerwear',
        name: 'Espresso Suede Architectural Overshirt',
        brand: 'Veyron Atelier',
        price: 6499,
        color: 'Charcoal Espresso',
        material: '100% Split Suede',
        productSlug: 'espresso-suede-architectural-overshirt',
      },
      {
        id: 'g-m2-tee',
        slot: 'top',
        name: 'Heavyweight Supima Crew T-Shirt',
        brand: 'Halden & Rue',
        price: 1299,
        color: 'Obsidian Black',
        material: '280 GSM Supima Cotton',
      },
      {
        id: 'g-m2-jeans',
        slot: 'bottom',
        name: 'Tapered Dark Indigo Selvedge Jeans',
        brand: 'NOIR DISTRICT',
        price: 3499,
        color: 'Raw Indigo',
        material: '13.5 oz Japanese Selvedge Denim',
      },
      {
        id: 'g-m2-sneakers',
        slot: 'footwear',
        name: 'Minimalist Ivory Leather Low-Tops',
        brand: 'Velmora',
        price: 4999,
        color: 'Soft Ivory',
        material: 'Nappa Calfskin & Cup Sole',
      },
    ],
    totalPrice: 16296,
  },
  {
    id: 'look-female-champagne',
    title: 'Champagne Trench Atelier',
    gender: 'female',
    buildLabel: 'Editorial Frame (176 cm)',
    styleTag: 'Day-to-Evening',
    modelImage: VERIFIED_LOCAL_ASSETS.studioFemaleChampagne,
    description:
      'Luminous champagne silk-wool trench draped over an ivory mulberry silk shirt, crisp black tailored trousers, and architectural leather court heels.',
    garments: [
      {
        id: 'g-f1-trench',
        slot: 'outerwear',
        name: 'Champagne Silk-Wool Structured Trench',
        brand: 'Maison Elvara',
        price: 11499,
        color: 'Champagne Beige',
        material: '78% Virgin Wool, 22% Mulberry Silk',
        productSlug: 'champagne-silk-wool-trench-coat',
      },
      {
        id: 'g-f1-blouse',
        slot: 'top',
        name: 'Ivory Mulberry Silk Relaxed Shirt',
        brand: 'Maison Elvara',
        price: 3999,
        color: 'Warm Ivory',
        material: '100% 19-Momme Silk Charmeuse',
      },
      {
        id: 'g-f1-trousers',
        slot: 'bottom',
        name: 'High-Rise Tailored Cigarette Trousers',
        brand: 'Halden & Rue',
        price: 3499,
        color: 'Obsidian Black',
        material: 'Compact Virgin Wool Crepe',
      },
      {
        id: 'g-f1-heels',
        slot: 'footwear',
        name: 'Pointed Calfskin Kitten-Heel Pumps',
        brand: 'Velmora',
        price: 5499,
        color: 'Jet Black',
        material: 'Italian Smooth Calfskin',
      },
    ],
    totalPrice: 24496,
  },
  {
    id: 'look-female-obsidian',
    title: 'Noir Velvet Evening Silhouette',
    gender: 'female',
    buildLabel: 'Editorial Frame (176 cm)',
    styleTag: 'Evening Luxury',
    modelImage: VERIFIED_LOCAL_ASSETS.studioFemaleObsidian,
    detailImage: VERIFIED_LOCAL_ASSETS.blazerFabricDetail,
    description:
      'Contrast evening tailoring pairing a plush obsidian velvet jacket and ivory silk camisole with fluid champagne-ivory wide-leg trousers.',
    garments: [
      {
        id: 'g-f2-jacket',
        slot: 'outerwear',
        name: 'Obsidian Velvet Evening Jacket',
        brand: 'Halden & Rue',
        price: 7499,
        color: 'Midnight Obsidian',
        material: 'Silk-Viscose Pile Velvet',
        productSlug: 'obsidian-velvet-double-breasted-jacket',
      },
      {
        id: 'g-f2-cami',
        slot: 'top',
        name: 'Satin-Bias Ivory Silk Camisole',
        brand: 'Maison Elvara',
        price: 2499,
        color: 'Ivory Pearl',
        material: '100% Silk Satin',
      },
      {
        id: 'g-f2-trousers',
        slot: 'bottom',
        name: 'Champagne Ivory Wide-Leg Pleated Trousers',
        brand: 'Maison Elvara',
        price: 4299,
        color: 'Champagne Ivory',
        material: 'Fluid Viscose-Silk Crepe',
      },
      {
        id: 'g-f2-heels',
        slot: 'footwear',
        name: 'Sculpted Patent Pointed Pumps',
        brand: 'Velmora',
        price: 5999,
        color: 'Obsidian',
        material: 'Patent Calfskin',
      },
    ],
    totalPrice: 20296,
  },
]

