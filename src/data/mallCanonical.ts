import { Store3DData, mall3DStores } from './mall3dData'
import { allProducts } from './products'
import { allMovies } from './cinema'
import { allEntertainment } from './entertainment'
import { allServices } from './services'
import { allRestaurants } from './restaurants'
import { Product, Movie, Entertainment, Service, Restaurant } from './types'

export type MallFloorCode = '3' | '2' | '1' | 'G' | 'P1' | 'P2'

export interface FloorBandSpec {
  code: MallFloorCode
  label: string
  shortLabel: string
  subtitle: string
  isBasement: boolean
  /** Vertical band on 1024x576 architectural render (percentage 0-100) */
  bandTopPct?: number
  bandHeightPct?: number
  /** GSAP focus target when selecting floor */
  focusZoom: number
  focusPanY: number // normalized offset (-100 to 100 in container pct)
}

export const MALL_FLOORS: FloorBandSpec[] = [
  {
    code: '3',
    label: 'Level 3',
    shortLabel: 'L3',
    subtitle: 'Entertainment, Cinema & Rooftop Dining',
    isBasement: false,
    bandTopPct: 6,
    bandHeightPct: 21,
    focusZoom: 1.55,
    focusPanY: 32,
  },
  {
    code: '2',
    label: 'Level 2',
    shortLabel: 'L2',
    subtitle: 'Haute Couture & Prestige Cosmetics',
    isBasement: false,
    bandTopPct: 27,
    bandHeightPct: 21,
    focusZoom: 1.55,
    focusPanY: 12,
  },
  {
    code: '1',
    label: 'Level 1',
    shortLabel: 'L1',
    subtitle: 'Tech Innovation & Botanical Skincare',
    isBasement: false,
    bandTopPct: 48,
    bandHeightPct: 20,
    focusZoom: 1.55,
    focusPanY: -12,
  },
  {
    code: 'G',
    label: 'Ground Floor',
    shortLabel: 'G',
    subtitle: 'Gourmet Dining, Cafés & Grand Atrium',
    isBasement: false,
    bandTopPct: 68,
    bandHeightPct: 24,
    focusZoom: 1.55,
    focusPanY: -31,
  },
  {
    code: 'P1',
    label: 'P1 Valet',
    shortLabel: 'P1',
    subtitle: 'VIP Valet Lounge, EV Superchargers & Auto Spa',
    isBasement: true,
    focusZoom: 1,
    focusPanY: 0,
  },
  {
    code: 'P2',
    label: 'P2 Parking',
    shortLabel: 'P2',
    subtitle: 'Secure Long-Stay Valet & Porter Luggage Vault',
    isBasement: true,
    focusZoom: 1,
    focusPanY: 0,
  },
]

export interface ArchitecturalHotspot {
  id: string
  name: string
  brand: string
  floorId: MallFloorCode
  category: Store3DData['category']
  /** Exact normalized X coordinate (0-100) relative to 1024x576 image or basement schematic */
  x: number
  /** Exact normalized Y coordinate (0-100) relative to 1024x576 image or basement schematic */
  y: number
  badge: string
  wing: Store3DData['wing']
  shopNumber: string
}

/**
 * Calibrated directly against /public/aurelia/mall-realistic-view.jpg (1024x576).
 * Basement P1 & P2 hotspots live on dedicated subterranean deck layouts and NEVER appear on upper floors.
 */
export const ARCHITECTURAL_HOTSPOTS: ArchitecturalHotspot[] = [
  // ── LEVEL 3 (Rooftop Entertainment, Cinema & Café) ──────────────────────────
  {
    id: 'atrium-cafe',
    name: 'The Atrium Café & Terrace',
    brand: 'Atrium Café',
    floorId: '3',
    category: 'DINING',
    x: 14.0,
    y: 20.5,
    badge: 'Rooftop Terrace',
    wing: 'West Wing',
    shopNumber: '3-410',
  },
  {
    id: 'pvr-cinemas',
    name: 'PVR INOX Insignia',
    brand: 'PVR Cinemas',
    floorId: '3',
    category: 'ENTERTAINMENT',
    x: 36.5,
    y: 15.2,
    badge: '7-Star Cinema',
    wing: 'Central Atrium',
    shopNumber: '3-400',
  },
  {
    id: 'game-zone',
    name: 'Aurelia Game Zone & VR Arcade',
    brand: 'Game Zone',
    floorId: '3',
    category: 'ENTERTAINMENT',
    x: 55.2,
    y: 13.8,
    badge: 'VR & Arcade',
    wing: 'East Wing',
    shopNumber: '3-401',
  },
  {
    id: 'kids-play-zone',
    name: 'Wonderland Kids Play Zone',
    brand: 'Kids Play Zone',
    floorId: '3',
    category: 'ENTERTAINMENT',
    x: 79.5,
    y: 20.2,
    badge: 'Family Fun',
    wing: 'East Wing',
    shopNumber: '3-402',
  },

  // ── LEVEL 2 (Fashion & Prestige Cosmetics) ──────────────────────────────────
  {
    id: 'zara-flagship',
    name: 'Zara Flagship',
    brand: 'ZARA',
    floorId: '2',
    category: 'FASHION',
    x: 13.5,
    y: 37.5,
    badge: 'Fashion',
    wing: 'West Wing',
    shopNumber: '2-301',
  },
  {
    id: 'hm-flagship',
    name: 'H&M Flagship',
    brand: 'H&M',
    floorId: '2',
    category: 'FASHION',
    x: 28.5,
    y: 37.2,
    badge: 'Fashion',
    wing: 'West Wing',
    shopNumber: '2-302',
  },
  {
    id: 'tommy-hilfiger',
    name: 'Tommy Hilfiger',
    brand: 'Tommy Hilfiger',
    floorId: '2',
    category: 'FASHION',
    x: 37.2,
    y: 34.0,
    badge: 'Heritage',
    wing: 'Central Atrium',
    shopNumber: '2-300',
  },
  {
    id: 'sephora-flagship',
    name: 'Sephora Flagship',
    brand: 'SEPHORA',
    floorId: '2',
    category: 'BEAUTY',
    x: 75.2,
    y: 36.2,
    badge: 'Cosmetics',
    wing: 'East Wing',
    shopNumber: '2-305',
  },
  {
    id: 'nykaa-luxe',
    name: 'Nykaa Luxe',
    brand: 'NYKAA LUXE',
    floorId: '2',
    category: 'BEAUTY',
    x: 86.2,
    y: 40.0,
    badge: 'Prestige Beauty',
    wing: 'East Wing',
    shopNumber: '2-306',
  },

  // ── LEVEL 1 (Tech Innovation & Botanical Skincare) ──────────────────────────
  {
    id: 'samsung-experience',
    name: 'Samsung Experience Store',
    brand: 'SAMSUNG',
    floorId: '1',
    category: 'ELECTRONICS',
    x: 13.5,
    y: 56.8,
    badge: 'Galaxy Studio',
    wing: 'West Wing',
    shopNumber: '1-206',
  },
  {
    id: 'apple-flagship',
    name: 'Apple Flagship Showroom',
    brand: 'Apple',
    floorId: '1',
    category: 'ELECTRONICS',
    x: 30.2,
    y: 56.5,
    badge: 'Flagship Store',
    wing: 'North Wing',
    shopNumber: '1-201',
  },
  {
    id: 'croma-electronics',
    name: 'Croma Electronics',
    brand: 'crōma',
    floorId: '1',
    category: 'ELECTRONICS',
    x: 75.8,
    y: 57.5,
    badge: 'Tech & Audio',
    wing: 'East Wing',
    shopNumber: '1-207',
  },
  {
    id: 'the-body-shop',
    name: 'The Body Shop',
    brand: 'The Body Shop',
    floorId: '1',
    category: 'BEAUTY',
    x: 86.5,
    y: 60.2,
    badge: 'Botanical Skincare',
    wing: 'East Wing',
    shopNumber: '1-208',
  },

  // ── GROUND FLOOR (Dining, Cafés & Grand Central Atrium) ─────────────────────
  {
    id: 'mcdonalds',
    name: "McDonald's Gourmet",
    brand: "McDonald's",
    floorId: 'G',
    category: 'DINING',
    x: 15.2,
    y: 76.0,
    badge: 'Gourmet & McCafé',
    wing: 'West Wing',
    shopNumber: 'G-100',
  },
  {
    id: 'fountain-atrium',
    name: 'Grand Central Atrium & Fountain',
    brand: 'Central Atrium',
    floorId: 'G',
    category: 'SERVICE',
    x: 49.0,
    y: 77.2,
    badge: 'Golden Fountain',
    wing: 'Central Atrium',
    shopNumber: 'G-000',
  },
  {
    id: 'starbucks-reserve',
    name: 'Starbucks Reserve',
    brand: 'Starbucks',
    floorId: 'G',
    category: 'DINING',
    x: 61.5,
    y: 73.2,
    badge: 'Reserve Bar',
    wing: 'East Wing',
    shopNumber: 'G-110',
  },
  {
    id: 'food-court',
    name: 'Aurelia Grand Food Court',
    brand: 'Food Court',
    floorId: 'G',
    category: 'DINING',
    x: 83.8,
    y: 76.8,
    badge: 'Culinary Hub',
    wing: 'East Wing',
    shopNumber: 'G-112',
  },

  // ── BASEMENT P1 (Valet & EV Superchargers — dedicated P1 deck only) ─────────
  {
    id: 'vip-valet-lounge',
    name: 'Aurelia VIP Valet Lounge',
    brand: 'VIP Valet',
    floorId: 'P1',
    category: 'SERVICE',
    x: 22.0,
    y: 55.0,
    badge: 'Valet Lounge',
    wing: 'Central Atrium',
    shopNumber: 'P1-V01',
  },
  {
    id: 'ev-supercharger-hub',
    name: 'Aurelia EV Supercharger Hub',
    brand: 'EV Supercharger',
    floorId: 'P1',
    category: 'SERVICE',
    x: 50.0,
    y: 55.0,
    badge: '250kW Hub',
    wing: 'East Wing',
    shopNumber: 'P1-EV04',
  },
  {
    id: 'prestige-car-spa',
    name: 'Prestige Auto Spa & Detailing',
    brand: 'Car Spa',
    floorId: 'P1',
    category: 'SERVICE',
    x: 78.0,
    y: 55.0,
    badge: 'Detailing',
    wing: 'West Wing',
    shopNumber: 'P1-S08',
  },

  // ── BASEMENT P2 (Long-Stay Valet & Porter Vault — dedicated P2 deck only) ───
  {
    id: 'long-stay-valet',
    name: 'Secure Long-Stay Valet',
    brand: 'Long-Stay Valet',
    floorId: 'P2',
    category: 'SERVICE',
    x: 34.0,
    y: 55.0,
    badge: 'Secure Parking',
    wing: 'West Wing',
    shopNumber: 'P2-L01',
  },
  {
    id: 'porter-luggage-vault',
    name: 'Porter & Luggage Vault',
    brand: 'Porter Vault',
    floorId: 'P2',
    category: 'SERVICE',
    x: 66.0,
    y: 55.0,
    badge: 'Luggage Transfer',
    wing: 'Central Atrium',
    shopNumber: 'P2-V02',
  },
]

/**
 * Canonical store ID aliases connecting architectural storefront IDs to verified product catalog storeIds.
 */
export const STORE_ID_ALIASES: Record<string, string[]> = {
  'samsung-experience': ['samsung-experience', 'samsung-store'],
  'samsung-store': ['samsung-store', 'samsung-experience'],
  'croma-electronics': ['croma-electronics', 'croma-megastore'],
  'croma-megastore': ['croma-megastore', 'croma-electronics'],
  'lifestyle-store': ['lifestyle-store', 'lifestyle-flagship'],
  'lifestyle-flagship': ['lifestyle-flagship', 'lifestyle-store'],
  'apple-store-ground': ['apple-store-ground', 'apple-flagship'],
  'apple-flagship': ['apple-flagship', 'apple-store-ground'],
  'tanishq-jewellery': ['tanishq-jewellery', 'tanishq-store'],
}

/**
 * Normalize raw floor strings from DB or legacy data into canonical floor codes.
 */
export function normalizeFloorCode(floor?: string | null): MallFloorCode {
  const f = (floor || 'G').trim().toLowerCase()
  if (f === 'p2' || f.includes('parking 2') || f.includes('p2')) return 'P2'
  if (f === 'p1' || f.includes('parking 1') || f.includes('valet') || f.includes('basement')) return 'P1'
  if (f === '3' || f.includes('3rd') || f.includes('level 3') || f.includes('03')) return '3'
  if (f === '2' || f.includes('2nd') || f.includes('level 2') || f.includes('02')) return '2'
  if (f === '1' || f.includes('1st') || f.includes('level 1') || f.includes('01')) return '1'
  return 'G'
}

/**
 * Build the canonical store directory aligned with architectural hotspots and floor map.
 */
export function buildCanonicalArchitecturalStores(): Store3DData[] {
  const byId = new Map<string, Store3DData>()

  // First seed from hotspot stores so every visible architectural bay has exact floor & shop data
  for (const h of ARCHITECTURAL_HOTSPOTS) {
    const existing = mall3DStores.find((s) => s.id === h.id)
    byId.set(h.id, {
      id: h.id,
      name: existing?.name || h.name,
      tagline: existing?.tagline || h.badge,
      category: h.category,
      floorId: h.floorId,
      wing: h.wing,
      shopNumber: h.shopNumber,
      modelPosition: existing?.modelPosition || [0, 0, 0],
      description: existing?.description || `Welcome to ${h.name} at AURELIA Luxury Mall.`,
      image: existing?.image || '/aurelia/mall-realistic-view.jpg',
      rating: existing?.rating ?? 4.7,
      reviewCount: existing?.reviewCount ?? 450,
      hours: existing?.hours || '10:00 AM – 10:00 PM',
      currentOffers: existing?.currentOffers || ['AURELIA Member Privileges'],
      tags: existing?.tags || [h.category],
      phone: existing?.phone,
    })
  }

  return Array.from(byId.values())
}

export interface DbProductItem {
  id: string
  name: string
  sku: string
  sellingPrice: number
  currentStock: number
  minimumStock: number
  unit: string
  description: string | null
  categoryName: string
  storeName: string
  storeId: string
  imageUrl?: string | null
  sizes?: string | null
  colors?: string | null
  specs?: string | null
}

export interface InspectableCatalogItem {
  id: string
  name: string
  brand: string
  category: string
  subCategory: string
  price: number
  originalPrice?: number
  discount?: number
  rating?: number
  reviewCount?: number
  availability: string
  currentStock?: number
  unit?: string
  sku?: string
  store: string
  storeId: string
  floor: string
  image: string
  badge?: string
  description: string
  tags: string[]
  sizes?: string[]
  colors?: string[]
  specs?: Record<string, string>
  isFromDatabase?: boolean
}

export interface ResolvedStoreCatalog {
  items: InspectableCatalogItem[]
  movies: Movie[]
  entertainment: Entertainment[]
  services: Service[]
  restaurants: Restaurant[]
}

function parseListField(raw?: string | null): string[] | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean)
    } catch {
      // fallback to comma split
    }
  }
  return trimmed.split(',').map((s) => s.trim()).filter(Boolean)
}

function parseSpecsField(raw?: string | null): Record<string, string> | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  try {
    const parsed = JSON.parse(trimmed)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>
    }
  } catch {
    // ignore invalid JSON
  }
  return undefined
}

/**
 * Deterministic, category-safe product & service resolver.
 * Never invents fake products or random stock/ratings, and strictly prevents category leakage
 * (e.g. fashion products in parking or food in luggage storage).
 */
export function resolveStoreCatalogItems(
  store: Store3DData,
  dbProducts: DbProductItem[] = [],
  customProductImages: Record<string, string> = {}
): ResolvedStoreCatalog {
  const normalizedCategory = (store.category || '').toUpperCase()
  const storeAliases = STORE_ID_ALIASES[store.id] || [store.id]
  const storeNameLower = store.name.toLowerCase()

  // 1. Real Database Products attached specifically to this storeId
  const matchingDbItems: InspectableCatalogItem[] = dbProducts
    .filter((p) => p.storeId === store.id)
    .map((p) => ({
      id: p.id,
      name: p.name,
      brand: store.name,
      category: (p.categoryName || store.category).toUpperCase(),
      subCategory: p.categoryName || store.category,
      price: p.sellingPrice,
      availability:
        p.currentStock <= 0
          ? 'Out of Stock'
          : p.currentStock <= p.minimumStock
          ? `Low Stock (${p.currentStock} ${p.unit} left)`
          : `In Stock (${p.currentStock} ${p.unit})`,
      currentStock: p.currentStock,
      unit: p.unit,
      sku: p.sku,
      store: store.name,
      storeId: store.id,
      floor: `Level ${store.floorId} · ${store.wing}`,
      image: customProductImages[p.id] || p.imageUrl || store.image,
      description: p.description || `${p.name} available at ${store.name}.`,
      tags: [p.categoryName, p.sku].filter(Boolean),
      sizes: parseListField(p.sizes),
      colors: parseListField(p.colors),
      specs: parseSpecsField(p.specs),
      isFromDatabase: true,
    }))

  // 2. Verified Static Catalog Products matched strictly by storeId/alias or exact brand (never cross-contaminating services)
  const isServiceStore = normalizedCategory === 'SERVICE'
  const matchingCatalogProducts: Product[] = allProducts.filter((p) => {
    const idMatch = storeAliases.includes(p.storeId)
    const exactBrandMatch =
      !isServiceStore &&
      p.brand.toLowerCase() === storeNameLower &&
      (p.category.toUpperCase() === normalizedCategory ||
        (normalizedCategory === 'FASHION' && (p.category === 'FASHION' || p.category === 'KIDS')))

    if (!idMatch && !exactBrandMatch) return false

    // Prevent unrelated categories inside Service / Basement stores
    if (isServiceStore && p.category.toUpperCase() !== 'SERVICE') {
      return false
    }
    return true
  })

  const catalogItems: InspectableCatalogItem[] = matchingCatalogProducts.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    subCategory: p.subCategory,
    price: p.price,
    originalPrice: p.originalPrice,
    discount: p.discount,
    rating: p.rating,
    reviewCount: p.reviewCount,
    availability: p.availability,
    store: p.store,
    storeId: p.storeId,
    floor: p.floor,
    image: customProductImages[p.id] || p.image,
    badge: p.badge,
    description: p.description,
    tags: p.tags,
    isFromDatabase: false,
  }))

  // Combine DB + verified catalog without duplicating IDs
  const seenIds = new Set(matchingDbItems.map((i) => i.id))
  const items = [...matchingDbItems, ...catalogItems.filter((i) => !seenIds.has(i.id))]

  // 3. Domain-specific structured records (Movies, Entertainment, Services, Restaurants)
  const movies =
    store.id === 'pvr-cinemas' || storeNameLower.includes('pvr') || storeNameLower.includes('cinema')
      ? allMovies
      : []

  const entertainment =
    normalizedCategory === 'ENTERTAINMENT' && store.id !== 'pvr-cinemas'
      ? allEntertainment.filter((e) => {
          if (store.id === 'kids-play-zone') return e.category.toLowerCase().includes('kids')
          if (store.id === 'game-zone') {
            return (
              e.category.toLowerCase().includes('gaming') ||
              e.category.toLowerCase().includes('arcade') ||
              e.category.toLowerCase().includes('bowling')
            )
          }
          return true
        })
      : []

  const services = isServiceStore
    ? allServices.filter((s) => {
        if (store.id === 'prestige-car-spa') return s.category.toLowerCase().includes('car')
        if (store.id === 'fountain-atrium') return false
        return s.mapLocation?.floor === store.floorId || s.name.toLowerCase().includes(storeNameLower)
      })
    : []

  const restaurants =
    normalizedCategory === 'DINING'
      ? allRestaurants.filter((r) => {
          if (store.id === 'atrium-cafe') return r.floor.includes('03') || r.cuisine.toLowerCase().includes('cafe')
          return r.floor.includes(store.floorId === 'G' ? 'Ground' : `0${store.floorId}`)
        })
      : []

  return { items, movies, entertainment, services, restaurants }
}

