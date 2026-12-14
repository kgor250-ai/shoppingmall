export type AssetScope = 'MALL' | 'FLOOR' | 'STORE' | 'PRODUCT'

export type AssetType =
  | 'MALL_IMAGE'
  | 'FLOOR_IMAGE'
  | 'ENTRANCE_IMAGE'
  | 'INTERIOR_IMAGE'
  | 'VIDEO'
  | 'CHARACTER_IMAGE'
  | 'PRODUCT_IMAGE'
  | 'PANORAMA_IMAGE'
  | 'FALLBACK'

export interface ManagedAssetRecord {
  id: string
  scope: AssetScope | string
  refId: string
  assetType: AssetType | string
  title: string
  url: string
  posterUrl?: string | null
  metadataJson?: string | null
  isActive: boolean
}

export type InteriorTemplateKind =
  | 'FASHION'
  | 'FOOTWEAR'
  | 'ELECTRONICS'
  | 'BEAUTY'
  | 'JEWELLERY'
  | 'DINING'
  | 'CINEMA'
  | 'GAMING'
  | 'KIDS_PLAY'
  | 'PARKING'
  | 'LUGGAGE'
  | 'ATRIUM'
  | 'SERVICE'

export interface InteriorThemeConfig {
  kind: InteriorTemplateKind
  title: string
  subtitle: string
  accentHex: string
  accentGlow: string
  backdropGradient: string
  defaultInteriorImage: string
  defaultEntranceImage: string
  panoramaImage: string
  characterLookbookImages: string[]
  ambientTagline: string
}

/**
 * Verified local architectural, interior, and editorial assets in /public/aurelia.
 * Never references nonexistent local image or video files.
 */
export const VERIFIED_LOCAL_ASSETS = {
  mallExterior: '/aurelia/generated/mall-exterior.jpg',
  mallArchitecture: '/aurelia/mall-realistic-view.jpg',
  atriumPanorama: '/aurelia/generated/atrium-panorama.jpg',
  mallHero: '/aurelia/hero.jpg',
  fashionAtelier: '/aurelia/atelier.jpg',
  fineDining: '/aurelia/dining.jpg',
  highJewellery: '/aurelia/jewelry.jpg',
  electronicsPavilion: '/aurelia/generated/electronics-pavilion.jpg',
  cinemaLounge: '/aurelia/generated/cinema-lounge.jpg',
  gamingArena: '/aurelia/generated/gaming-arena.jpg',
  valetBasement: '/aurelia/generated/valet-basement.jpg',
  studioMaleObsidian: '/aurelia/generated/studio-male-obsidian.jpg',
  studioMaleCasual: '/aurelia/generated/studio-male-casual.jpg',
  studioFemaleChampagne: '/aurelia/generated/studio-female-champagne.jpg',
  studioFemaleObsidian: '/aurelia/generated/studio-female-obsidian.jpg',
  blazerFabricDetail: '/aurelia/generated/blazer-fabric-detail.jpg',
} as const

export const FLOOR_IMAGE_ASSETS: Record<string, { image: string; title: string; subtitle: string }> = {
  ALL: {
    image: VERIFIED_LOCAL_ASSETS.mallArchitecture,
    title: 'Aurelia Multi-Level Cutaway',
    subtitle: 'Four retail & entertainment levels around the Grand Central Atrium',
  },
  '3': {
    image: VERIFIED_LOCAL_ASSETS.mallArchitecture,
    title: 'Level 3 — Entertainment, Cinema & Rooftop Dining',
    subtitle: 'PVR INOX Insignia, Game Zone VR Arcade, Wonderland Kids & Atrium Café',
  },
  '2': {
    image: VERIFIED_LOCAL_ASSETS.mallArchitecture,
    title: 'Level 2 — Haute Couture & Prestige Beauty',
    subtitle: 'Zara, H&M, Tommy Hilfiger, Sephora Flagship & Nykaa Luxe',
  },
  '1': {
    image: VERIFIED_LOCAL_ASSETS.mallArchitecture,
    title: 'Level 1 — Tech Innovation & Botanical Skincare',
    subtitle: 'Samsung Experience, Apple Flagship, Croma Electronics & The Body Shop',
  },
  G: {
    image: VERIFIED_LOCAL_ASSETS.mallArchitecture,
    title: 'Ground Floor — Culinary Promenade & Grand Atrium',
    subtitle: "McDonald's Gourmet, Grand Central Fountain, Starbucks Reserve & Food Court",
  },
  P1: {
    image: VERIFIED_LOCAL_ASSETS.valetBasement,
    title: 'Basement P1 — VIP Valet & EV Supercharger Hub',
    subtitle: 'Chauffeur reception, 250kW fast-charging bays & Prestige Auto Spa',
  },
  P2: {
    image: VERIFIED_LOCAL_ASSETS.valetBasement,
    title: 'Basement P2 — Long-Stay Valet & Porter Luggage Vault',
    subtitle: 'Climate-monitored overnight bays & hands-free boutique porter transfer',
  },
}

export function resolveInteriorTemplateKind(category: string, storeId?: string): InteriorTemplateKind {
  const id = (storeId || '').toLowerCase()
  const cat = (category || '').toUpperCase()

  if (id === 'porter-luggage-vault' || id.includes('luggage') || id.includes('porter') || id.includes('valere')) {
    return 'LUGGAGE'
  }
  if (
    id === 'vip-valet-lounge' ||
    id === 'ev-supercharger-hub' ||
    id === 'prestige-car-spa' ||
    id === 'long-stay-valet' ||
    id.includes('valet') ||
    id.includes('parking') ||
    id.includes('car-spa') ||
    id.includes('supercharger')
  ) {
    return 'PARKING'
  }
  if (id === 'fountain-atrium' || id.includes('atrium')) {
    return id.includes('cafe') ? 'DINING' : 'ATRIUM'
  }
  if (id.includes('pvr') || id.includes('cinema') || id.includes('inox') || id.includes('cine')) return 'CINEMA'
  if (id.includes('game') || id.includes('arcade') || id.includes('vr') || id.includes('nexus')) return 'GAMING'
  if (id.includes('kids') || id.includes('play') || id.includes('hamleys') || id.includes('mothercare')) return 'KIDS_PLAY'

  if (cat.includes('FOOTWEAR') || id.includes('sneaker') || id.includes('velmora')) return 'FOOTWEAR'
  if (cat.includes('FASHION') || cat.includes('CLOTH') || cat.includes('SPORTS') || id.includes('halden') || id.includes('veyron') || id.includes('elvara')) return 'FASHION'
  if (cat.includes('ELEC') || cat.includes('TECH') || id.includes('axiom')) return 'ELECTRONICS'
  if (cat.includes('JEWEL') || cat.includes('WATCH') || cat.includes('HOROLOGY') || id.includes('aurelis') || id.includes('chronelle')) return 'JEWELLERY'
  if (cat.includes('BEAUTY') || cat.includes('COSMETIC') || cat.includes('SKINCARE') || id.includes('elan') || id.includes('serein')) return 'BEAUTY'
  if (cat.includes('DINING') || cat.includes('FOOD') || cat.includes('CAFE') || cat.includes('BEVERAGE') || id.includes('ivory') || id.includes('ember')) return 'DINING'
  if (cat.includes('SERVICE')) return 'SERVICE'

  return 'FASHION'
}

export function getCategoryInteriorTemplate(
  category: string,
  storeId?: string,
  storeImage?: string
): InteriorThemeConfig {
  const kind = resolveInteriorTemplateKind(category, storeId)
  const fallbackStoreImg = storeImage || VERIFIED_LOCAL_ASSETS.atriumPanorama

  switch (kind) {
    case 'FASHION':
    case 'FOOTWEAR':
      return {
        kind,
        title: kind === 'FOOTWEAR' ? 'Curated Footwear Salon' : 'Haute Couture Runway Salon',
        subtitle: 'Lookbook Styling · Collection Highlights · Tactile Inspection',
        accentHex: '#d4af37',
        accentGlow: 'rgba(212, 175, 55, 0.35)',
        backdropGradient: 'from-[#16121b] via-[#0a090e] to-[#120e0b]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.fashionAtelier,
        defaultEntranceImage: fallbackStoreImg,
        panoramaImage: VERIFIED_LOCAL_ASSETS.fashionAtelier,
        characterLookbookImages: [
          VERIFIED_LOCAL_ASSETS.studioMaleObsidian,
          VERIFIED_LOCAL_ASSETS.studioFemaleChampagne,
          VERIFIED_LOCAL_ASSETS.studioFemaleObsidian,
          VERIFIED_LOCAL_ASSETS.studioMaleCasual,
        ],
        ambientTagline: 'Curated seasonal silhouettes illuminated in warm architectural spotlighting.',
      }
    case 'ELECTRONICS':
      return {
        kind,
        title: 'Flagship Tech & Acoustic Pavilion',
        subtitle: 'Precision Hardware Showcase · Interactive Specifications',
        accentHex: '#93c5fd',
        accentGlow: 'rgba(147, 197, 253, 0.25)',
        backdropGradient: 'from-[#0d131f] via-[#080a10] to-[#0c111a]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.electronicsPavilion,
        defaultEntranceImage: fallbackStoreImg,
        panoramaImage: VERIFIED_LOCAL_ASSETS.electronicsPavilion,
        characterLookbookImages: [],
        ambientTagline: 'Minimalist glass-and-titanium showroom engineered for precision hardware discovery.',
      }
    case 'BEAUTY':
    case 'JEWELLERY':
      return {
        kind,
        title: kind === 'JEWELLERY' ? 'High Jewellery & Horology Vault' : 'Prestige Beauty & Parfumerie Atelier',
        subtitle: 'Illuminated Vitrine Display · Artisanal Craftsmanship',
        accentHex: kind === 'JEWELLERY' ? '#e6ca85' : '#f472b6',
        accentGlow: kind === 'JEWELLERY' ? 'rgba(230, 202, 133, 0.35)' : 'rgba(244, 114, 182, 0.3)',
        backdropGradient: 'from-[#191118] via-[#0a080d] to-[#150f14]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.highJewellery,
        defaultEntranceImage: fallbackStoreImg,
        panoramaImage: VERIFIED_LOCAL_ASSETS.highJewellery,
        characterLookbookImages: [],
        ambientTagline: 'Velvet-lined museum vitrines celebrating rarity, scent, and precision.',
      }
    case 'DINING':
      return {
        kind,
        title: 'Culinary Promenade & Tasting Room',
        subtitle: 'Signature Courses · Artisanal Beverages · Ambience',
        accentHex: '#f59e0b',
        accentGlow: 'rgba(245, 158, 11, 0.32)',
        backdropGradient: 'from-[#1b120c] via-[#0b0807] to-[#160f0a]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.fineDining,
        defaultEntranceImage: fallbackStoreImg,
        panoramaImage: VERIFIED_LOCAL_ASSETS.fineDining,
        characterLookbookImages: [],
        ambientTagline: 'Warm candlelight, curated menus, and refined hospitality.',
      }
    case 'CINEMA':
      return {
        kind,
        title: 'AURELIA CINÉ — Screening Lounge',
        subtitle: 'IMAX Laser 4K · Dolby Atmos · Recliner Showtimes',
        accentHex: '#c5a059',
        accentGlow: 'rgba(197, 160, 89, 0.4)',
        backdropGradient: 'from-[#18101c] via-[#09070d] to-[#120b15]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.cinemaLounge,
        defaultEntranceImage: fallbackStoreImg,
        panoramaImage: VERIFIED_LOCAL_ASSETS.cinemaLounge,
        characterLookbookImages: [],
        ambientTagline: 'Private screening foyer with live showtimes and recliner auditorium seating.',
      }
    case 'GAMING':
      return {
        kind,
        title: 'NEXUS Arena — VR & Simulator Deck',
        subtitle: 'Motion Cockpits · VR Pods · Reserve Play Slots',
        accentHex: '#a855f7',
        accentGlow: 'rgba(168, 85, 247, 0.3)',
        backdropGradient: 'from-[#140e24] via-[#08070f] to-[#0e0a1a]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.gamingArena,
        defaultEntranceImage: fallbackStoreImg,
        panoramaImage: VERIFIED_LOCAL_ASSETS.gamingArena,
        characterLookbookImages: [],
        ambientTagline: 'Architectural simulation pods and competitive racing cockpits.',
      }
    case 'KIDS_PLAY':
      return {
        kind,
        title: 'Wonderland Family Play Pavilion',
        subtitle: 'Supervised Soft Play · Creative Zones · Session Passes',
        accentHex: '#34d399',
        accentGlow: 'rgba(52, 211, 153, 0.3)',
        backdropGradient: 'from-[#0e1b18] via-[#080c0b] to-[#0c1614]',
        defaultInteriorImage: fallbackStoreImg,
        defaultEntranceImage: fallbackStoreImg,
        panoramaImage: fallbackStoreImg,
        characterLookbookImages: [],
        ambientTagline: 'Safe, joyful multi-level adventure zones supervised by certified staff.',
      }
    case 'PARKING':
      return {
        kind,
        title: 'Subterranean Valet & EV Service Deck',
        subtitle: 'Valet Dispatch · 250kW Charging · Ceramic Care',
        accentHex: '#38bdf8',
        accentGlow: 'rgba(56, 189, 248, 0.3)',
        backdropGradient: 'from-[#0b1520] via-[#070a0f] to-[#0a121a]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.valetBasement,
        defaultEntranceImage: VERIFIED_LOCAL_ASSETS.valetBasement,
        panoramaImage: VERIFIED_LOCAL_ASSETS.valetBasement,
        characterLookbookImages: [],
        ambientTagline: 'Seamless subterranean arrival with dedicated valet and EV supercharger bays.',
      }
    case 'LUGGAGE':
      return {
        kind,
        title: 'Valère Travel & Secure Luggage Vault',
        subtitle: 'Hands-Free Shopping · Climate Lockers · Direct Trunk Transfer',
        accentHex: '#818cf8',
        accentGlow: 'rgba(129, 140, 248, 0.3)',
        backdropGradient: 'from-[#101224] via-[#07080f] to-[#0c0e1c]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.valetBasement,
        defaultEntranceImage: VERIFIED_LOCAL_ASSETS.valetBasement,
        panoramaImage: VERIFIED_LOCAL_ASSETS.valetBasement,
        characterLookbookImages: [],
        ambientTagline: 'Vaulted storage and white-glove parcel delivery straight to your vehicle.',
      }
    case 'ATRIUM':
    case 'SERVICE':
    default:
      return {
        kind,
        title: 'Grand Atrium & Guest Services',
        subtitle: 'Concierge Assistance · Landmarks · Guest Privileges',
        accentHex: '#c5a059',
        accentGlow: 'rgba(197, 160, 89, 0.35)',
        backdropGradient: 'from-[#161310] via-[#09080a] to-[#12100d]',
        defaultInteriorImage: VERIFIED_LOCAL_ASSETS.atriumPanorama,
        defaultEntranceImage: VERIFIED_LOCAL_ASSETS.atriumPanorama,
        panoramaImage: VERIFIED_LOCAL_ASSETS.atriumPanorama,
        characterLookbookImages: [],
        ambientTagline: 'Dedicated Aurelia hospitality in the circular architectural heart of the mall.',
      }
  }
}

export interface ResolvedStoreMedia {
  entranceImage: string
  interiorImage: string
  panoramaImage: string
  entranceVideoUrl: string | null
  videoPosterUrl: string
  characterImages: string[]
  customProductImages: Record<string, string>
}

export function resolveStoreMediaAssets(
  storeId: string,
  category: string,
  storeImage: string | undefined,
  dbAssets: ManagedAssetRecord[] = [],
  storeOverrides?: {
    entranceVideoUrl?: string | null
    interiorImageUrl?: string | null
    panoramaImageUrl?: string | null
  }
): ResolvedStoreMedia {
  const theme = getCategoryInteriorTemplate(category, storeId, storeImage)
  const storeAssets = dbAssets.filter(
    (a) => a.isActive && a.scope === 'STORE' && a.refId === storeId && Boolean(a.url?.trim())
  )

  const findUrl = (type: AssetType) => storeAssets.find((a) => a.assetType === type)?.url
  const videoAsset = storeAssets.find((a) => a.assetType === 'VIDEO')

  const characterAssets = storeAssets
    .filter((a) => a.assetType === 'CHARACTER_IMAGE')
    .map((a) => a.url)

  const customProductImages: Record<string, string> = {}
  for (const a of dbAssets) {
    if (a.isActive && a.scope === 'PRODUCT' && a.assetType === 'PRODUCT_IMAGE' && a.url?.trim()) {
      customProductImages[a.refId] = a.url
    }
  }

  return {
    entranceImage: findUrl('ENTRANCE_IMAGE') || storeImage || theme.defaultEntranceImage,
    interiorImage:
      findUrl('INTERIOR_IMAGE') || storeOverrides?.interiorImageUrl || theme.defaultInteriorImage,
    panoramaImage:
      findUrl('PANORAMA_IMAGE') || storeOverrides?.panoramaImageUrl || theme.panoramaImage,
    entranceVideoUrl: videoAsset?.url || storeOverrides?.entranceVideoUrl || null,
    videoPosterUrl:
      videoAsset?.posterUrl ||
      findUrl('ENTRANCE_IMAGE') ||
      storeImage ||
      theme.defaultInteriorImage,
    characterImages:
      characterAssets.length > 0 ? characterAssets : theme.characterLookbookImages,
    customProductImages,
  }
}
