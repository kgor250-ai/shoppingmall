'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import {
  ArrowLeft,
  Clock,
  Compass,
  Film,
  Gamepad2,
  MapPin,
  Sparkles,
  Store,
  Utensils,
  Eye,
  Info,
  ChevronRight,
  Car,
  Luggage,
  Cpu,
} from 'lucide-react'
import { Store3DData } from '@/data/mall3dData'
import {
  DbProductItem,
  InspectableCatalogItem,
  resolveStoreCatalogItems,
} from '@/data/mallCanonical'
import {
  ManagedAssetRecord,
  getCategoryInteriorTemplate,
  resolveStoreMediaAssets,
} from '@/lib/assets'
import { ImageWithFallback } from './ImageWithFallback'
import { InteractiveProductInspector } from './InteractiveProductInspector'

interface CinematicStoreExplorerProps {
  store: Store3DData
  dbProducts?: DbProductItem[]
  dbAssets?: ManagedAssetRecord[]
  onReturnToMall: () => void
  reducedMotion?: boolean
  lowPerfMode?: boolean
}

export function CinematicStoreExplorer({
  store,
  dbProducts = [],
  dbAssets = [],
  onReturnToMall,
  reducedMotion = false,
  lowPerfMode = false,
}: CinematicStoreExplorerProps) {
  const [phase, setPhase] = useState<'entering' | 'interior'>(
    reducedMotion ? 'interior' : 'entering'
  )
  const [videoFailed, setVideoFailed] = useState(false)
  const [activeSubCategory, setActiveSubCategory] = useState('ALL')
  const [inspectedItem, setInspectedItem] = useState<InspectableCatalogItem | null>(null)
  const [activeLookIndex, setActiveLookIndex] = useState(0)
  const [showPanorama, setShowPanorama] = useState(false)
  const [panoramaOffset, setPanoramaOffset] = useState(50)
  const [liveDbProducts, setLiveDbProducts] = useState<DbProductItem[]>(dbProducts)
  const [liveAssets, setLiveAssets] = useState<ManagedAssetRecord[]>(dbAssets)

  const entranceStageRef = useRef<HTMLDivElement>(null)
  const heroVisualRef = useRef<HTMLDivElement>(null)

  // Preload live DB stock & assets for the selected store only
  useEffect(() => {
    let cancelled = false
    fetch(`/api/mall/explore?storeId=${encodeURIComponent(store.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        if (Array.isArray(data.products) && data.products.length > 0) {
          setLiveDbProducts((prev) => {
            const merged = new Map(prev.map((p) => [p.id, p]))
            for (const p of data.products) merged.set(p.id, p)
            return Array.from(merged.values())
          })
        }
        if (Array.isArray(data.assets) && data.assets.length > 0) {
          setLiveAssets((prev) => {
            const merged = new Map(prev.map((a) => [a.id, a]))
            for (const a of data.assets) merged.set(a.id, a)
            return Array.from(merged.values())
          })
        }
      })
      .catch(() => {
        // Keep initial props gracefully
      })
    return () => {
      cancelled = true
    }
  }, [store.id])

  const theme = useMemo(
    () => getCategoryInteriorTemplate(store.category, store.id, store.image),
    [store.category, store.id, store.image]
  )

  const media = useMemo(
    () =>
      resolveStoreMediaAssets(store.id, store.category, store.image, liveAssets, {
        entranceVideoUrl: (store as any).entranceVideoUrl,
        interiorImageUrl: (store as any).interiorImageUrl,
        panoramaImageUrl: (store as any).panoramaImageUrl,
      }),
    [store, liveAssets]
  )

  const catalog = useMemo(
    () => resolveStoreCatalogItems(store, liveDbProducts, media.customProductImages),
    [store, liveDbProducts, media.customProductImages]
  )

  // Cinematic Entrance Transition (GSAP zoom-in curtain -> never blank black screen)
  useEffect(() => {
    if (reducedMotion || lowPerfMode) {
      const raf = requestAnimationFrame(() => setPhase('interior'))
      return () => cancelAnimationFrame(raf)
    }
    const el = entranceStageRef.current
    if (el) {
      gsap.fromTo(
        el,
        { scale: 1.08, opacity: 0.35 },
        { scale: 1, opacity: 1, duration: 0.75, ease: 'power3.out' }
      )
    }
    const timer = setTimeout(() => {
      setPhase('interior')
    }, media.entranceVideoUrl && !videoFailed ? 2800 : 950)
    return () => clearTimeout(timer)
  }, [store.id, reducedMotion, lowPerfMode, media.entranceVideoUrl, videoFailed])

  // Subcategory pills
  const subCategories = useMemo(() => {
    const subs = Array.from(new Set(catalog.items.map((i) => i.subCategory).filter(Boolean)))
    return ['ALL', ...subs]
  }, [catalog.items])

  const filteredItems = useMemo(() => {
    if (activeSubCategory === 'ALL') return catalog.items
    return catalog.items.filter((i) => i.subCategory === activeSubCategory)
  }, [catalog.items, activeSubCategory])

  // Lookbook / outfit switcher items for Fashion/Footwear (only real items with verified images)
  const lookbookItems = useMemo(() => {
    return catalog.items.filter((i) => Boolean(i.image)).slice(0, 6)
  }, [catalog.items])

  const activeLook = lookbookItems[activeLookIndex] || lookbookItems[0] || null

  // Subtle 2.5D hero parallax inside interior
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || lowPerfMode || !heroVisualRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    gsap.to(heroVisualRef.current, {
      rotateY: nx * 5,
      rotateX: -ny * 4,
      duration: 0.45,
      ease: 'power2.out',
    })
  }

  const handleStageMouseLeave = () => {
    if (!heroVisualRef.current) return
    gsap.to(heroVisualRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.5,
      ease: 'power2.out',
    })
  }

  return (
    <div className="relative w-full h-full bg-[#07070a] text-[#fbf8f3] overflow-hidden flex flex-col">
      {/* SINGLE CONSISTENT TOP NAVIGATION BAR */}
      <div className="relative z-30 px-4 py-3 border-b border-white/10 bg-[#0a0a0f]/95 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onReturnToMall}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] text-xs font-sans font-bold uppercase tracking-wider hover:shadow-[0_0_20px_rgba(197,160,89,0.5)] transition-all flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Mall</span>
        </button>

        <div className="flex items-center gap-3 min-w-0">
          <div className="text-right hidden sm:block">
            <div className="font-serif text-sm font-bold text-[#fbf8f3] truncate">
              {store.name}
            </div>
            <div className="text-[10px] text-[#e6ca85] uppercase tracking-widest">
              {store.floorId === 'G' ? 'Ground Floor' : `Level ${store.floorId}`} · {store.wing} ·{' '}
              {store.shopNumber}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPanorama((p) => !p)}
            className={`px-3 py-1.5 rounded-full border text-[10px] uppercase tracking-wider font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              showPanorama
                ? 'bg-[#c5a059]/20 border-[#c5a059] text-[#e6ca85]'
                : 'bg-white/5 border-white/15 text-white/75 hover:border-[#c5a059]/50'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>{showPanorama ? 'Interior View' : 'Panoramic Look'}</span>
          </button>
        </div>
      </div>

      {/* ENTRANCE TRANSITION OVERLAY (never blank black screen) */}
      <AnimatePresence>
        {phase === 'entering' && (
          <motion.div
            key="entrance-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeInOut' }}
            className="absolute inset-0 top-[53px] z-40 bg-[#08070c] flex items-center justify-center overflow-hidden"
          >
            <div ref={entranceStageRef} className="relative w-full h-full flex items-center justify-center">
              {media.entranceVideoUrl && !videoFailed ? (
                <video
                  src={media.entranceVideoUrl}
                  poster={media.videoPosterUrl}
                  autoPlay
                  muted
                  playsInline
                  onEnded={() => setPhase('interior')}
                  onError={() => setVideoFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageWithFallback
                  src={media.entranceImage}
                  alt={`${store.name} storefront entrance`}
                  category={store.category}
                  className="w-full h-full object-cover opacity-55 scale-105 transition-transform duration-1000"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-[#07070a]/50 to-black/60" />

              <div className="relative z-10 text-center px-6 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/20 border border-[#c5a059]/50 text-[10px] uppercase tracking-[0.28em] text-[#e6ca85] mb-3">
                  <Sparkles className="h-3 w-3" />
                  <span>Entering {theme.title}</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-5xl text-[#fbf8f3] font-light tracking-wider uppercase mb-2">
                  {store.name}
                </h2>
                <p className="text-xs sm:text-sm text-white/70 mb-5">{theme.ambientTagline}</p>
                <button
                  type="button"
                  onClick={() => setPhase('interior')}
                  className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-[#c5a059] text-white hover:text-[#0a0a0c] border border-white/20 text-[10px] uppercase tracking-widest font-semibold transition-all cursor-pointer"
                >
                  Enter Now →
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CATEGORY-SPECIFIC 2.5D STORE INTERIOR */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-6">
        {/* 1. Panoramic Mode OR Category Interior Stage */}
        {showPanorama ? (
          <div className="rounded-2xl border border-[#c5a059]/40 bg-[#0b0a10] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059] font-semibold">
                  2.5D Panoramic Interior Preview
                </span>
                <h3 className="font-serif text-lg text-[#fbf8f3]">{store.name} — Spatial Panorama</h3>
              </div>
              <span className="text-[11px] text-white/55">Drag slider to pan across room</span>
            </div>
            <div className="relative h-64 sm:h-80 w-full rounded-xl overflow-hidden border border-white/10">
              <img
                src={media.panoramaImage}
                alt={`${store.name} panorama`}
                style={{ objectPosition: `${panoramaOffset}% center` }}
                className="w-full h-full object-cover transition-[object-position] duration-150"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={panoramaOffset}
              onChange={(e) => setPanoramaOffset(Number(e.target.value))}
              aria-label="Pan panoramic view"
              className="w-full accent-[#c5a059] cursor-pointer"
            />
          </div>
        ) : (
          <div
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            style={{ perspective: '1200px' }}
            className={`rounded-2xl border border-[#c5a059]/35 bg-gradient-to-br ${theme.backdropGradient} p-4 sm:p-6 relative overflow-hidden`}
          >
            <div
              ref={heroVisualRef}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center relative z-10"
            >
              {/* Visual Showcase (6 cols) */}
              <div className="lg:col-span-6 relative h-56 sm:h-72 rounded-2xl overflow-hidden border border-white/15 bg-black/50 shadow-2xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={
                      (theme.kind === 'FASHION' || theme.kind === 'FOOTWEAR') && activeLook
                        ? activeLook.id
                        : media.interiorImage
                    }
                    initial={reducedMotion ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="w-full h-full"
                  >
                    <ImageWithFallback
                      src={
                        (theme.kind === 'FASHION' || theme.kind === 'FOOTWEAR') && activeLook
                          ? activeLook.image
                          : theme.kind === 'ELECTRONICS' && activeLook
                          ? activeLook.image
                          : media.interiorImage
                      }
                      alt={store.name}
                      category={store.category}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 pointer-events-none" />

                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                  <div>
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-widest font-bold bg-black/75 border"
                      style={{ color: theme.accentHex, borderColor: `${theme.accentHex}66` }}
                    >
                      {theme.title}
                    </span>
                    {(theme.kind === 'FASHION' ||
                      theme.kind === 'FOOTWEAR' ||
                      theme.kind === 'ELECTRONICS') &&
                      activeLook && (
                        <div className="text-sm font-serif text-white font-semibold mt-1 drop-shadow">
                          {activeLook.name} — ₹{activeLook.price.toLocaleString('en-IN')}
                        </div>
                      )}
                  </div>
                  {activeLook && (
                    <button
                      type="button"
                      onClick={() => setInspectedItem(activeLook)}
                      className="px-3 py-1.5 rounded-full bg-[#c5a059] text-[#0a0a0c] text-[10px] font-bold uppercase tracking-wider hover:bg-[#e6ca85] transition-colors shrink-0 cursor-pointer"
                    >
                      Inspect
                    </button>
                  )}
                </div>
              </div>

              {/* Store Info & Category Context Panel (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[#c5a059] font-semibold">
                    {theme.kind === 'CINEMA' ? (
                      <Film className="h-3.5 w-3.5" />
                    ) : theme.kind === 'GAMING' || theme.kind === 'KIDS_PLAY' ? (
                      <Gamepad2 className="h-3.5 w-3.5" />
                    ) : theme.kind === 'DINING' ? (
                      <Utensils className="h-3.5 w-3.5" />
                    ) : theme.kind === 'ELECTRONICS' ? (
                      <Cpu className="h-3.5 w-3.5" />
                    ) : theme.kind === 'PARKING' ? (
                      <Car className="h-3.5 w-3.5" />
                    ) : theme.kind === 'LUGGAGE' ? (
                      <Luggage className="h-3.5 w-3.5" />
                    ) : (
                      <Store className="h-3.5 w-3.5" />
                    )}
                    <span>{theme.subtitle}</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#fbf8f3] font-light mt-1">
                    {store.name}
                  </h2>
                  <p className="text-xs text-white/70 leading-relaxed mt-2">
                    {store.description}
                  </p>
                </div>

                {/* Store Meta Badges */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#c5a059] shrink-0" />
                    <span className="truncate">
                      {store.floorId === 'G' ? 'Ground' : `Level ${store.floorId}`} · {store.shopNumber}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[#c5a059] shrink-0" />
                    <span className="truncate">{store.hours}</span>
                  </div>
                </div>

                {/* Reference-Video Style Collection / Lookbook Switcher (Fashion / Footwear / Tech) */}
                {(theme.kind === 'FASHION' ||
                  theme.kind === 'FOOTWEAR' ||
                  theme.kind === 'ELECTRONICS') &&
                  lookbookItems.length > 1 && (
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-[#e6ca85] font-semibold mb-2">
                        {theme.kind === 'ELECTRONICS'
                          ? 'Featured Hardware Switcher'
                          : 'Interactive Lookbook & Outfit Switcher'}
                      </div>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
                        {lookbookItems.map((look, idx) => (
                          <button
                            key={look.id}
                            type="button"
                            onClick={() => setActiveLookIndex(idx)}
                            className={`p-1.5 rounded-xl border flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                              activeLookIndex === idx
                                ? 'bg-[#c5a059]/20 border-[#c5a059] text-white'
                                : 'bg-white/[0.03] border-white/10 text-white/65 hover:border-white/30'
                            }`}
                          >
                            <img
                              src={look.image}
                              alt={look.name}
                              className="w-8 h-8 rounded-lg object-cover"
                            />
                            <span className="text-[11px] font-medium max-w-[110px] truncate">
                              {look.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Active Store Offers */}
                {store.currentOffers && store.currentOffers.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#c5a059]/10 border border-[#c5a059]/30 text-[11px] text-[#f3e5ab] flex items-start gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#c5a059] shrink-0 mt-0.5" />
                    <span>{store.currentOffers[0]}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. CINEMA SHOWTIMES SECTION (Only for Cinema stores) */}
        {theme.kind === 'CINEMA' && catalog.movies.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg text-[#fbf8f3]">Now Screening at {store.name}</h3>
              <span className="text-[10px] uppercase tracking-widest text-[#c5a059]">
                {catalog.movies.length} Films
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {catalog.movies.slice(0, 4).map((mov) => (
                <div
                  key={mov.id}
                  className="p-3 rounded-2xl bg-[#0e0c14] border border-white/10 flex gap-3 items-center"
                >
                  <ImageWithFallback
                    src={mov.poster}
                    alt={mov.title}
                    category="ENTERTAINMENT"
                    className="w-16 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-serif font-bold text-[#fbf8f3] truncate">
                      {mov.title}
                    </div>
                    <div className="text-[10px] text-white/55 mt-0.5">
                      {mov.screen} · {mov.duration}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {mov.showtimes.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-[#e6ca85]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. RESTAURANT CHEF & SIGNATURE DISHES (Only for Dining stores) */}
        {theme.kind === 'DINING' && catalog.restaurants.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-serif text-lg text-[#fbf8f3]">Culinary Highlights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {catalog.restaurants.slice(0, 2).map((rest) => (
                <div
                  key={rest.id}
                  className="p-4 rounded-2xl bg-[#110d0b] border border-[#c5a059]/25 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm font-bold text-[#fbf8f3]">
                      {rest.name}
                    </span>
                    <span className="text-[10px] text-[#c5a059]">{rest.cuisine}</span>
                  </div>
                  <p className="text-[11px] text-white/60">{rest.chef}</p>
                  <div className="space-y-1 pt-1">
                    {rest.signatureDishes.slice(0, 2).map((dish) => (
                      <div key={dish.name} className="flex justify-between text-[11px] text-white/80">
                        <span className="truncate pr-2">{dish.name}</span>
                        <span className="text-[#e6ca85] shrink-0">{dish.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. SERVICES SECTION (For Parking, Luggage, Concierge, Auto Spa) */}
        {catalog.services.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-serif text-lg text-[#fbf8f3]">Available Facility Services</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {catalog.services.map((srv) => (
                <div
                  key={srv.id}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex gap-3 items-start"
                >
                  <ImageWithFallback
                    src={srv.image}
                    alt={srv.name}
                    category="SERVICE"
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-serif font-bold text-[#fbf8f3]">{srv.name}</div>
                    <div className="text-[11px] text-[#e6ca85] font-semibold mt-0.5">{srv.price}</div>
                    <p className="text-[11px] text-white/60 line-clamp-2 mt-1">{srv.description}</p>
                    <div className="text-[10px] text-emerald-400 mt-1.5">{srv.openingHours}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. VERIFIED PRODUCTS / MENU / PASSES HOTSPOTS */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059] font-semibold block">
                {theme.kind === 'DINING'
                  ? 'Menu Exploration'
                  : theme.kind === 'PARKING' || theme.kind === 'LUGGAGE'
                  ? 'Service Packages & Passes'
                  : theme.kind === 'CINEMA' || theme.kind === 'GAMING' || theme.kind === 'KIDS_PLAY'
                  ? 'Tickets & Session Passes'
                  : 'Verified In-Store Catalog'}
              </span>
              <h3 className="font-serif text-lg text-[#fbf8f3]">
                {filteredItems.length} {filteredItems.length === 1 ? 'Item' : 'Items'} Available
              </h3>
            </div>

            {subCategories.length > 2 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {subCategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setActiveSubCategory(sub)}
                    className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      activeSubCategory === sub
                        ? 'bg-[#c5a059] text-[#0a0a0c]'
                        : 'bg-white/[0.04] text-white/65 hover:text-white border border-white/10'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredItems.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center">
              <Info className="h-6 w-6 text-[#c5a059] mx-auto mb-2" />
              <div className="font-serif text-sm text-[#fbf8f3]">
                {store.id === 'fountain-atrium'
                  ? 'Architectural Landmark & Guest Concierge Hub'
                  : 'No products currently cataloged for this store'}
              </div>
              <p className="text-xs text-white/50 mt-1 max-w-md mx-auto">
                {store.id === 'fountain-atrium'
                  ? 'Enjoy hourly musical fountain performances at 4:00 PM, 6:00 PM, and 8:00 PM or consult the central concierge desk.'
                  : 'Products added by the Store Owner in the Store Panel will appear here automatically with live stock levels.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setInspectedItem(item)}
                  className="text-left group rounded-2xl bg-[#0e0d14] border border-white/10 hover:border-[#c5a059]/60 overflow-hidden transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  <div className="relative h-40 w-full bg-[#07070a] overflow-hidden">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.name}
                      category={item.category}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/70 border border-white/15 text-[9px] uppercase tracking-wider text-[#e6ca85]">
                      {item.subCategory || item.category}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#c5a059] text-[#0a0a0c] text-[9px] font-bold uppercase tracking-wider opacity-90 group-hover:opacity-100 flex items-center gap-1">
                      <span>Inspect</span>
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>

                  <div className="p-3.5 space-y-1.5 w-full">
                    <h4 className="font-serif text-sm text-[#fbf8f3] font-semibold line-clamp-1 group-hover:text-[#e6ca85] transition-colors">
                      {item.name}
                    </h4>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="font-serif text-[#e6ca85] font-bold">
                        ₹{Number(item.price).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-emerald-400">
                        {typeof item.currentStock === 'number'
                          ? `${item.currentStock} ${item.unit || 'pcs'}`
                          : item.availability}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product Inspection Modal */}
      <InteractiveProductInspector
        item={inspectedItem}
        storeName={store.name}
        onClose={() => setInspectedItem(null)}
        reducedMotion={reducedMotion}
      />
    </div>
  )
}

