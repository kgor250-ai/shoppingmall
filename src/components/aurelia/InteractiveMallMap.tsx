'use client'

import React, { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import {
  Search,
  MapPin,
  Store,
  Compass,
  ChevronRight,
  SlidersHorizontal,
  Navigation,
  Clock,
  Layers,
  X,
  CheckCircle2,
  Footprints,
  Star,
  ShoppingBag,
} from 'lucide-react'
import {
  Store3DData,
  calculateMallRoute,
  mallLandmarks,
} from '@/data/mall3dData'
import {
  DbProductItem,
  MALL_FLOORS,
  MallFloorCode,
  STORE_ID_ALIASES,
  buildCanonicalArchitecturalStores,
  normalizeFloorCode,
} from '@/data/mallCanonical'
import { ManagedAssetRecord } from '@/lib/assets'
import { RealisticMallArchitecturalView } from './RealisticMallArchitecturalView'
import { FirstPersonMallExplorer } from './FirstPersonMallExplorer'
import { BrandLogoBadge } from './BrandLogoBadge'
import { allStores } from '@/data/stores'

export interface InteractiveMallMapProps {
  onSelectStoreDetails?: (store: any) => void
}

export function InteractiveMallMap({ onSelectStoreDetails }: InteractiveMallMapProps) {
  const [selectedFloor, setSelectedFloor] = useState<string>('ALL')
  const [viewMode, setViewMode] = useState<'cutaway' | '3d-walk'>('cutaway')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [enteredStore, setEnteredStore] = useState<Store3DData | null>(null)
  const [isNavigating, setIsNavigating] = useState(false)
  const [startLandmarkId, setStartLandmarkId] = useState<string>(
    mallLandmarks[0]?.id || 'start-main-entrance'
  )

  const [dbStores, setDbStores] = useState<Store3DData[]>([])
  const [dbProducts, setDbProducts] = useState<DbProductItem[]>([])
  const [dbAssets, setDbAssets] = useState<ManagedAssetRecord[]>([])

  useEffect(() => {
    let cancelled = false
    fetch('/api/mall/explore')
      .then((res) => (res.ok ? res.json() : null))
      .then((res) => {
        if (cancelled || !res) return
        if (Array.isArray(res.stores)) setDbStores(res.stores)
        if (Array.isArray(res.products)) setDbProducts(res.products)
        if (Array.isArray(res.assets)) setDbAssets(res.assets)
      })
      .catch(() => {
        // Canonical stores continue to work seamlessly
      })
    return () => {
      cancelled = true
    }
  }, [])

  const canonicalMallStores: Store3DData[] = useMemo(() => {
    return buildCanonicalArchitecturalStores()
  }, [])

  const combinedStores = useMemo(() => {
    const merged = [...canonicalMallStores]
    for (const dbStore of dbStores) {
      if (!merged.find((s) => s.id === dbStore.id || s.shopNumber === dbStore.shopNumber)) {
        merged.push({
          ...dbStore,
          floorId: normalizeFloorCode(dbStore.floorId),
        })
      }
    }
    return merged
  }, [canonicalMallStores, dbStores])

  const [selectedStore, setSelectedStore] = useState<Store3DData | null>(
    () => canonicalMallStores.find((s) => s.id === 'zara-flagship') || canonicalMallStores[0] || null
  )

  // Filter stores on currently selected floor & search query
  const displayedFloorStores = useMemo(() => {
    return combinedStores.filter((s) => {
      const matchFloor = selectedFloor === 'ALL' || s.floorId === selectedFloor
      const matchSearch =
        !searchQuery ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.shopNumber.toLowerCase().includes(searchQuery.toLowerCase())
      const matchCategory =
        !selectedCategory ||
        s.category.toUpperCase() === selectedCategory.toUpperCase()
      return matchFloor && matchSearch && matchCategory
    })
  }, [combinedStores, selectedFloor, searchQuery, selectedCategory])

  const handleSelectFloorChange = (nextFloor: string) => {
    setSelectedFloor(nextFloor)
    setEnteredStore(null)
    // Automatically open First-Person 3D Eye View whenever a specific floor is opened,
    // and show the full architectural cutaway when returning to All Levels.
    if (nextFloor === 'ALL') {
      setViewMode('cutaway')
    } else {
      setViewMode('3d-walk')
    }
    const nextList = combinedStores.filter((s) => {
      const matchFloor = nextFloor === 'ALL' || s.floorId === nextFloor
      const matchSearch =
        !searchQuery ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.shopNumber.toLowerCase().includes(searchQuery.toLowerCase())
      const matchCategory =
        !selectedCategory || s.category.toUpperCase() === selectedCategory.toUpperCase()
      return matchFloor && matchSearch && matchCategory
    })
    if (nextList.length > 0 && (!selectedStore || !nextList.some((s) => s.id === selectedStore.id))) {
      setSelectedStore(nextList[0])
    }
  }

  const handleToggleViewMode = (mode: 'cutaway' | '3d-walk') => {
    if (mode === '3d-walk' && selectedFloor === 'ALL') {
      const targetFloor = activeDetailStore?.floorId || '1'
      setSelectedFloor(targetFloor)
    }
    setEnteredStore(null)
    setViewMode(mode)
  }

  const handleSelectStoreFromSidebar = (store: Store3DData) => {
    setSelectedStore(store)
    if (selectedFloor !== 'ALL' && selectedFloor !== store.floorId) {
      setSelectedFloor(store.floorId)
      setEnteredStore(null)
    }
  }

  const handleOpenStoreModal = (store: Store3DData) => {
    const aliases = STORE_ID_ALIASES[store.id] || [store.id]
    const originalStore = allStores.find(
      (s) => aliases.includes(s.id) || s.name.toLowerCase() === store.name.toLowerCase()
    ) || {
      id: store.id,
      name: store.name,
      tagline: store.tagline || '',
      category: store.category,
      floor: `Level ${store.floorId} · ${store.wing}`,
      hours: store.hours || '10:00 AM – 10:00 PM',
      image: store.image,
      description: store.description || 'Welcome to our boutique.',
      rating: store.rating || 4.5,
      reviewCount: store.reviewCount || 0,
      currentOffers: store.currentOffers || [],
      similarBrands: [],
    }

    if (onSelectStoreDetails) {
      onSelectStoreDetails(originalStore)
    }
  }

  const handleEnterShop = (store: Store3DData) => {
    setSelectedStore(store)
    setEnteredStore(store)
  }

  const handleExitShop = () => {
    setEnteredStore(null)
  }

  // Active store for right panel (always respects current floor list)
  const activeDetailStore =
    (selectedStore && displayedFloorStores.some((s) => s.id === selectedStore.id)
      ? selectedStore
      : displayedFloorStores[0]) || null

  const [navStepIndex, setNavStepIndex] = useState<number>(0)
  const [navIsRunning, setNavIsRunning] = useState<boolean>(false)

  // Computed navigation route using A* graph algorithm
  const currentRoute = useMemo(() => {
    if (!activeDetailStore) return null
    return calculateMallRoute(startLandmarkId, activeDetailStore)
  }, [startLandmarkId, activeDetailStore])

  return (
    <section
      id="map"
      className="pt-24 lg:pt-32 pb-20 px-3 sm:px-6 md:px-8 bg-[#060608] relative overflow-hidden font-sans select-none"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#c5a059]/5 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#e6ca85]/5 blur-[160px] pointer-events-none" />

      <div className="max-w-[1780px] mx-auto relative z-10">
        {/* 3-Column Luxury Architecture Viewport matching reference screenshot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* ========================================================= */}
          {/* LEFT PANEL: Interactive 3D Map, Floor Selector, Store List */}
          {/* ========================================================= */}
          <div className="lg:col-span-3 xl:col-span-3 space-y-4">
            <div className="bg-[#0d0c12]/95 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl">
              {/* Header Title */}
              <div className="mb-5">
                <h2 className="font-serif text-lg sm:text-xl text-[#c5a059] font-medium tracking-wide uppercase">
                  INTERACTIVE MALL EXPLORER
                </h2>
                <p className="text-xs text-white/50 mt-1 leading-relaxed">
                  Explore Aurelia in cinematic 2.5D across all retail levels, dining terraces, and subterranean valet decks.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative mb-5">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <input
                  type="text"
                  placeholder="Search stores, brands or services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-2.5 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-[#fbf8f3] placeholder:text-white/30 focus:outline-none focus:border-[#c5a059] transition-all"
                />
                <SlidersHorizontal className="absolute right-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40" />
              </div>

              {/* Stores Header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-semibold text-[#fbf8f3]">
                    {selectedFloor === 'ALL'
                      ? 'All Stores & Boutiques'
                      : `Stores on ${selectedFloor === 'G' ? 'Ground Floor' : `Level ${selectedFloor}`}`}
                  </h4>
                  {selectedFloor !== 'ALL' && (
                    <button
                      onClick={() => setSelectedFloor('ALL')}
                      className="text-[10px] text-[#c5a059] hover:underline uppercase tracking-wider"
                    >
                      (Show All)
                    </button>
                  )}
                </div>
                <span className="text-xs text-white/40 font-medium">
                  {displayedFloorStores.length}
                </span>
              </div>

              {/* Stores List */}
              <div className="space-y-2 max-h-[460px] xl:max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                {displayedFloorStores.length === 0 ? (
                  <div className="py-10 px-3 text-center rounded-xl bg-white/[0.02] border border-white/5 flex flex-col items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-[#c5a059]/10 border border-[#c5a059]/30 flex items-center justify-center mb-3">
                      <Search className="h-4 w-4 text-[#c5a059]" />
                    </div>
                    <h5 className="font-serif text-xs text-[#fbf8f3] font-medium mb-1">
                      No stores found
                    </h5>
                    <p className="text-[10px] text-white/40 max-w-xs mb-3">
                      {searchQuery
                        ? `No results found for "${searchQuery}".`
                        : `No stores available on this level.`}
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery('')
                        setSelectedCategory(null)
                        setSelectedFloor('ALL')
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-[#c5a059] text-white hover:text-black text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Clear Search & Filters
                    </button>
                  </div>
                ) : (
                  displayedFloorStores.map((store) => {
                    const isSelected = selectedStore?.id === store.id
                    return (
                      <div
                        key={store.id}
                        onClick={() => handleSelectStoreFromSidebar(store)}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-white/10 border-[#c5a059] shadow-md scale-[1.01]'
                            : 'bg-white/[0.02] border-transparent hover:border-white/10 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <BrandLogoBadge name={store.name} category={store.category} />
                          <div className="min-w-0">
                            <h5 className="font-medium text-xs text-[#fbf8f3] truncate leading-tight">
                              {store.name}
                            </h5>
                            <p className="text-[10px] text-white/40 truncate mt-0.5">
                              {store.category} · {store.shopNumber} ({store.floorId === 'G' ? 'Ground' : store.floorId})
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-white/30 shrink-0" />
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* CENTER PANEL: Realistic 3D Mall Cutaway & Interactive View */}
          {/* ========================================================= */}
          <div className="lg:col-span-6 xl:col-span-6 space-y-3">
            {/* Top Luxury Floor Selector Bar */}
            <div className="bg-[#0d0c12]/95 border border-white/10 rounded-2xl p-2.5 shadow-xl backdrop-blur-xl flex items-center justify-between gap-1 overflow-x-auto scrollbar-none">
              <div className="flex items-center gap-1.5 text-xs font-serif text-[#c5a059] px-2 shrink-0">
                <Layers className="h-4 w-4" />
                <span className="hidden sm:inline font-bold uppercase tracking-wider text-[11px]">Level:</span>
              </div>
              <div className="flex items-center gap-1.5 flex-1 justify-end overflow-x-auto scrollbar-none">
                {[
                  { id: 'ALL', label: 'All Levels' },
                  ...MALL_FLOORS.map((f) => ({ id: f.code, label: f.label })),
                ].map((fl) => {
                  const isActive = selectedFloor === fl.id
                  const countForFloor =
                    fl.id === 'ALL'
                      ? combinedStores.length
                      : combinedStores.filter((s) => s.floorId === fl.id).length
                  return (
                    <button
                      key={fl.id}
                      onClick={() => handleSelectFloorChange(fl.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-sans font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] font-bold shadow-[0_0_15px_rgba(197,160,89,0.5)] scale-[1.02]'
                          : 'bg-white/[0.03] text-white/70 hover:text-white hover:bg-white/[0.08] border border-white/5'
                      }`}
                    >
                      <span>{fl.label}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-black/20 text-black' : 'bg-white/10 text-white/50'}`}>
                        {countForFloor}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* View Mode Switcher: 2.5D Cutaway vs. First-Person 3D Eye View */}
              <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 shrink-0 ml-1">
                <button
                  type="button"
                  onClick={() => handleToggleViewMode('cutaway')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === 'cutaway'
                      ? 'bg-white/15 text-[#f3e5ab] border border-[#c5a059]/40'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  Cutaway
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleViewMode('3d-walk')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === '3d-walk'
                      ? 'bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-black font-bold shadow'
                      : 'text-[#e6ca85] hover:bg-[#c5a059]/15'
                  }`}
                >
                  3D Walk
                </button>
              </div>
            </div>

            <div className="bg-[#060609]/90 rounded-2xl shadow-2xl border border-white/10 h-[540px] sm:h-[620px] xl:h-[680px] relative overflow-hidden flex flex-col backdrop-blur-md">
              <div className="flex-1 w-full h-full relative">
                {viewMode === '3d-walk' && selectedFloor !== 'ALL' ? (
                  <FirstPersonMallExplorer
                    floorId={selectedFloor as MallFloorCode}
                    onSelectFloor={(fl) => handleSelectFloorChange(fl)}
                    stores={combinedStores}
                    selectedStore={activeDetailStore}
                    onSelectStore={(store) => setSelectedStore(store)}
                    enteredStore={enteredStore}
                    onEnterStore={(store) => setEnteredStore(store)}
                    dbProducts={dbProducts}
                    dbAssets={dbAssets}
                    onBackToCutaway={() => handleToggleViewMode('cutaway')}
                    cutawayLabel="Cutaway View"
                  />
                ) : (
                  <RealisticMallArchitecturalView
                    selectedFloor={selectedFloor}
                    onSelectFloor={handleSelectFloorChange}
                    selectedCategory={selectedCategory}
                    onClearCategory={() => setSelectedCategory(null)}
                    selectedStore={activeDetailStore}
                    onSelectStore={(store) => setSelectedStore(store)}
                    combinedStores={combinedStores}
                    dbProducts={dbProducts}
                    dbAssets={dbAssets}
                    onOpenStoreModal={handleOpenStoreModal}
                    onEnterStore={handleEnterShop}
                    enteredStore={enteredStore}
                    onExitStore={handleExitShop}
                  />
                )}
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT PANEL: Selected Brand Details, Legend, Find Your Way */}
          {/* ========================================================= */}
          <div className="lg:col-span-3 xl:col-span-3 space-y-4">
            
            {/* 1. Selected Store Card */}
            {activeDetailStore && (
              <div className="bg-[#0d0c12]/95 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl relative overflow-hidden animate-fade-in">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <BrandLogoBadge
                      name={activeDetailStore.name}
                      category={activeDetailStore.category}
                      size="lg"
                    />
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#fbf8f3] leading-tight">
                        {activeDetailStore.name}
                      </h3>
                      <p className="text-xs text-white/50 capitalize mt-0.5">
                        {activeDetailStore.category.toLowerCase()}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full border border-[#c5a059]/60 text-[10px] font-medium text-[#c5a059] tracking-wider uppercase shrink-0">
                    Featured
                  </span>
                </div>

                {/* Details list with luxury icons */}
                <div className="space-y-3 mb-6 text-xs text-[#e8e2d8]">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#c5a059] shrink-0" />
                    <span>
                      {activeDetailStore.floorId === 'G'
                        ? 'Floor 0 - Ground Floor'
                        : activeDetailStore.floorId === 'P1'
                          ? 'Basement P1 - Valet & EV Hub'
                          : activeDetailStore.floorId === 'P2'
                            ? 'Basement P2 - Parking & Vault'
                            : `Floor ${activeDetailStore.floorId} - Level ${activeDetailStore.floorId}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Store className="h-4 w-4 text-[#c5a059] shrink-0" />
                    <span>Shop No. {activeDetailStore.shopNumber}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Compass className="h-4 w-4 text-[#c5a059] shrink-0" />
                    <span>{activeDetailStore.wing}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Star className="h-4 w-4 text-[#c5a059] fill-[#c5a059] shrink-0" />
                    <span>
                      {activeDetailStore.reviewCount > 0
                        ? `${activeDetailStore.rating} (${activeDetailStore.reviewCount >= 1000 ? `${(activeDetailStore.reviewCount / 1000).toFixed(1)}k` : activeDetailStore.reviewCount} reviews)`
                        : 'Verified Aurelia Tenant'}
                    </span>
                  </div>
                </div>

                {/* Dual Action Buttons: Explore Store & View Products */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handleEnterShop(activeDetailStore)}
                    className="py-3 px-2 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#b38e42] text-[#0a0a0c] font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(197,160,89,0.4)] hover:shadow-[0_0_30px_rgba(197,160,89,0.7)] transition-all hover:scale-[1.02] cursor-pointer"
                  >
                    <Store className="h-3.5 w-3.5 shrink-0" />
                    <span>Explore Store</span>
                  </button>

                  <button
                    onClick={() => handleOpenStoreModal(activeDetailStore)}
                    className="py-3 px-2 rounded-xl bg-white/10 hover:bg-white/20 border border-[#c5a059]/40 hover:border-[#c5a059] text-[#fbf8f3] font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 text-[#c5a059] shrink-0" />
                    <span>View Products</span>
                  </button>
                </div>
                <Link
                  href={`/stores/${activeDetailStore.id}`}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-black/40 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e2c285] transition hover:border-[#c5a059]"
                >
                  Open Dedicated Store Route <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            )}

            {/* 2. Legend Card */}
            <div className="bg-[#0d0c12]/95 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl">
              <h4 className="font-serif text-sm font-bold text-[#fbf8f3] mb-4">Legend</h4>
              <div className="grid grid-cols-1 gap-2.5 text-xs text-[#e8e2d8]">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 border border-[#d4af37] flex items-center justify-center text-[10px]">
                    🛍️
                  </span>
                  <span>Store</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#ea580c]/20 border border-[#ea580c] flex items-center justify-center text-[10px]">
                    🍽️
                  </span>
                  <span>Restaurant / Food</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#a855f7]/20 border border-[#a855f7] flex items-center justify-center text-[10px]">
                    🎬
                  </span>
                  <span>Entertainment</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#3b82f6]/20 border border-[#3b82f6] flex items-center justify-center text-[10px]">
                    🚻
                  </span>
                  <span>Restroom</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#06b6d4]/20 border border-[#06b6d4] flex items-center justify-center text-[10px]">
                    🛗
                  </span>
                  <span>Elevator</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#14b8a6]/20 border border-[#14b8a6] flex items-center justify-center text-[10px]">
                    🪜
                  </span>
                  <span>Escalator</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#ec4899]/20 border border-[#ec4899] flex items-center justify-center text-[10px]">
                    💳
                  </span>
                  <span>ATM</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#6366f1]/20 border border-[#6366f1] flex items-center justify-center text-[10px]">
                    🅿️
                  </span>
                  <span>Parking</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#ef4444]/20 border border-[#ef4444] flex items-center justify-center text-[10px]">
                    🚨
                  </span>
                  <span>Emergency Exit</span>
                </div>
              </div>
            </div>

            {/* 3. Find Your Way Card */}
            <div
              onClick={() => {
                if (activeDetailStore) setIsNavigating(true)
              }}
              className="bg-[#0d0c12]/95 border border-white/10 rounded-2xl p-3.5 shadow-2xl backdrop-blur-xl flex items-center gap-3.5 cursor-pointer hover:border-[#c5a059]/50 transition-all group"
            >
              <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-white/5">
                <img
                  src="/aurelia/mall-realistic-view.jpg"
                  alt="Interior Map"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h5 className="font-serif text-xs font-bold text-[#fbf8f3] group-hover:text-[#c5a059] transition-colors">
                  Find Your Way
                </h5>
                <p className="text-[10px] text-white/50 line-clamp-2 mt-0.5 leading-tight">
                  Get directions to any store with our smart navigation.
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-white/40 group-hover:text-[#c5a059] group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>

          </div>

        </div>
      </div>

      {/* Indoor Navigation Wayfinding Modal */}
      {isNavigating && currentRoute && activeDetailStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl animate-fade-in select-none">
          <div className="relative w-full max-w-2xl rounded-3xl bg-[#0d0c12] border border-[#c5a059]/40 shadow-2xl p-6 sm:p-8 flex flex-col max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#c5a059] flex items-center justify-center text-black shadow-lg">
                  <Navigation className="h-5 w-5 fill-black" />
                </div>
                <div>
                  <h3 className="font-serif text-lg sm:text-xl text-[#fbf8f3] font-bold tracking-wide">
                    Indoor Navigation & Wayfinding
                  </h3>
                  <p className="text-xs text-white/50">
                    A* Graph Pathfinder connecting corridors, escalators & elevators
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsNavigating(false)
                  setNavIsRunning(false)
                  setNavStepIndex(0)
                }}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto custom-scrollbar my-4 space-y-5 pr-1 flex-1">
              {/* Pickers: Start Location & Destination Store */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10">
                  <label className="text-[10px] text-[#c5a059] uppercase tracking-widest block font-bold mb-1.5">
                    Start Location
                  </label>
                  <select
                    value={startLandmarkId}
                    onChange={(e) => {
                      setStartLandmarkId(e.target.value)
                      setNavStepIndex(0)
                    }}
                    className="w-full bg-[#141219] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#fbf8f3] focus:outline-none focus:border-[#c5a059] cursor-pointer"
                  >
                    {mallLandmarks.map((lm) => (
                      <option key={lm.id} value={lm.id} className="bg-[#141219] text-white">
                        {lm.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10">
                  <span className="text-[10px] text-[#c5a059] uppercase tracking-widest block font-bold mb-1.5">
                    Destination Store
                  </span>
                  <div className="text-xs font-serif text-[#fbf8f3] font-bold truncate">
                    {activeDetailStore.name} ({activeDetailStore.shopNumber})
                  </div>
                  <div className="text-[10px] text-white/50 mt-0.5 truncate">
                    Floor {activeDetailStore.floorId} · {activeDetailStore.wing}
                  </div>
                </div>
              </div>

              {/* Route Summary Stats */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-[#141219] border border-white/10">
                  <Clock className="h-4 w-4 text-[#c5a059] mx-auto mb-1" />
                  <div className="text-xs font-bold text-white font-mono">{currentRoute.walkTime}</div>
                  <div className="text-[9px] text-white/40 uppercase tracking-widest">Est. Walking Time</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#141219] border border-white/10">
                  <Footprints className="h-4 w-4 text-[#c5a059] mx-auto mb-1" />
                  <div className="text-xs font-bold text-white font-mono">{currentRoute.distance}</div>
                  <div className="text-[9px] text-white/40 uppercase tracking-widest">Route Distance</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#141219] border border-white/10">
                  <Compass className="h-4 w-4 text-[#c5a059] mx-auto mb-1" />
                  <div className="text-xs font-bold text-white font-mono">
                    {currentRoute.floorTransition ? 'Level Change' : 'Same Level'}
                  </div>
                  <div className="text-[9px] text-white/40 uppercase tracking-widest">
                    {currentRoute.floorTransition ? currentRoute.floorTransition.type : 'Direct'}
                  </div>
                </div>
              </div>

              {/* Inter-Floor Transition Alert */}
              {currentRoute.floorTransition && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2.5">
                  <span className="text-base">🛗</span>
                  <span>
                    Inter-floor route: Take the <strong>{currentRoute.floorTransition.type}</strong> from Level {currentRoute.floorTransition.fromFloor} to Level {currentRoute.floorTransition.toFloor}.
                  </span>
                </div>
              )}

              {/* Step-by-Step Directions */}
              <div>
                <h4 className="text-xs font-serif font-bold text-[#fbf8f3] uppercase tracking-wider mb-3">
                  Turn-by-Turn Route Guidance
                </h4>
                <div className="space-y-2">
                  {currentRoute.routeSteps.map((step, idx) => {
                    const isStepActive = navIsRunning && navStepIndex === idx
                    const isCompleted = navIsRunning && navStepIndex > idx
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                          isStepActive
                            ? 'bg-[#c5a059]/20 border-[#c5a059] text-white shadow-md scale-[1.01]'
                            : isCompleted
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                              : 'bg-white/[0.02] border-white/5 text-white/70'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            isStepActive
                              ? 'bg-[#c5a059] text-black'
                              : isCompleted
                                ? 'bg-emerald-400 text-black'
                                : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                        </div>
                        <span className="text-xs font-sans leading-relaxed">{step}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => {
                  setNavIsRunning(false)
                  setNavStepIndex(0)
                }}
                className="px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs text-white/70 hover:text-white uppercase tracking-wider font-semibold transition-all cursor-pointer"
              >
                Reset Navigation
              </button>

              <div className="flex items-center gap-2">
                {navIsRunning && (
                  <button
                    onClick={() => {
                      if (navStepIndex < currentRoute.routeSteps.length - 1) {
                        setNavStepIndex((prev) => prev + 1)
                      } else {
                        setNavIsRunning(false)
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white uppercase tracking-wider transition-all cursor-pointer"
                  >
                    {navStepIndex < currentRoute.routeSteps.length - 1 ? 'Next Step →' : 'Arrived!'}
                  </button>
                )}

                <button
                  onClick={() => {
                    setNavIsRunning(true)
                    setNavStepIndex(0)
                  }}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(197,160,89,0.4)] hover:shadow-[0_0_30px_rgba(197,160,89,0.7)] transition-all cursor-pointer"
                >
                  {navIsRunning ? 'Restart Route' : 'Start Navigation'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(197,160,89,0.5); }
      `,
        }}
      />
    </section>
  )
}
