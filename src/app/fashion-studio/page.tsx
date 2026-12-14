'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Check,
  ShoppingBag,
  Bookmark,
  Columns2,
  ArrowRight,
  ZoomIn,
  Info,
} from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { STUDIO_LOOK_PRESETS, StudioLookPreset } from '@/data/aureliaEcosystem'
import { useCart } from '@/context/CartContext'

function createLocalOutfitKey(prefix: string): string {
  return `${prefix}-${Date.now()}`
}

export default function FashionStudioPage() {
  const { addToCart } = useCart()
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all')
  const [activeLookId, setActiveLookId] = useState<string>(STUDIO_LOOK_PRESETS[0].id)
  const [compareLookId, setCompareLookId] = useState<string | null>(null)
  const [showFabricZoom, setShowFabricZoom] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null)

  const filteredLooks = STUDIO_LOOK_PRESETS.filter(
    (l) => genderFilter === 'all' || l.gender === genderFilter
  )

  const activeLook: StudioLookPreset =
    filteredLooks.find((l) => l.id === activeLookId) || filteredLooks[0] || STUDIO_LOOK_PRESETS[0]

  const compareLook: StudioLookPreset | null = compareLookId
    ? STUDIO_LOOK_PRESETS.find((l) => l.id === compareLookId) || null
    : null

  const handleSaveOutfit = async () => {
    try {
      const res = await fetch('/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'SAVE_OUTFIT',
          title: activeLook.title,
          modelId: activeLook.id,
          garments: activeLook.garments,
          totalPrice: activeLook.totalPrice,
        }),
      })
      if (res.status === 401) {
        const savedLocal = JSON.parse(localStorage.getItem('aurelia_saved_outfits') || '[]')
        savedLocal.unshift({
          id: createLocalOutfitKey(activeLook.id),
          title: activeLook.title,
          totalPrice: activeLook.totalPrice,
          savedAt: new Date().toISOString(),
        })
        localStorage.setItem('aurelia_saved_outfits', JSON.stringify(savedLocal.slice(0, 10)))
        setSavedNotice('Outfit saved locally. Sign in to sync with your Aurelia Account.')
        return
      }
      const data = await res.json()
      if (data.success) {
        setSavedNotice('Outfit saved to your Aurelia Account.')
      }
    } catch {
      setSavedNotice('Unable to save outfit right now.')
    }
  }

  const handleAddCompleteLook = () => {
    for (const g of activeLook.garments) {
      addToCart(
        {
          id: g.id,
          name: g.name,
          brand: g.brand,
          category: 'FASHION',
          subCategory: g.slot.toUpperCase(),
          price: g.price,
          originalPrice: g.price,
          discount: 0,
          rating: 0,
          reviewCount: 0,
          availability: 'In Stock',
          store: g.brand,
          storeId: 'tommy-hilfiger',
          floor: 'Level 2 · Aurelia Atelier',
          image: activeLook.modelImage,
          description: `${g.name} (${g.color}) · ${g.material}`,
          tags: [g.slot, g.brand],
          featured: false,
          isNew: false,
          isTrending: false,
          isBestSeller: false,
        },
        1
      )
    }
    setAddedFeedback(`Added all ${activeLook.garments.length} garments from "${activeLook.title}" to your bag.`)
    setTimeout(() => setAddedFeedback(null), 2600)
  }

  return (
    <div className="min-h-screen bg-[#070709] text-[#fbf8f3]">
      <AureliaTopNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        {/* Studio Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#c5a059] mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Aurelia Virtual Fashion Studio</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-[#fbf8f3]">
              Interactive Atelier Styling
            </h1>
            <p className="text-xs sm:text-sm text-[#e8e2d8]/70 max-w-2xl mt-2">
              Preview curated photorealistic model ensembles across menswear and womenswear, inspect tailoring details, compare looks side-by-side, and view exact garment pricing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGenderFilter(g)
                  const first = STUDIO_LOOK_PRESETS.find((l) => g === 'all' || l.gender === g)
                  if (first) setActiveLookId(first.id)
                }}
                className={`px-4 py-2 rounded-full text-xs uppercase tracking-wider border cursor-pointer transition-colors ${
                  genderFilter === g
                    ? 'bg-[#c5a059] text-[#08080a] border-[#c5a059] font-bold'
                    : 'bg-white/[0.03] text-white/75 border-white/15 hover:border-[#c5a059]/50'
                }`}
              >
                {g === 'all' ? 'All Models' : g === 'male' ? 'Menswear Model' : 'Womenswear Model'}
              </button>
            ))}
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Photorealistic Model Viewport (or Compare View) */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className={`grid gap-4 ${
                compareLook ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {/* Primary Model Card */}
              <div className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden border border-[#c5a059]/40 bg-[#0c0b10] shadow-2xl">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={
                      showFabricZoom && activeLook.detailImage
                        ? activeLook.detailImage
                        : activeLook.modelImage
                    }
                    src={
                      showFabricZoom && activeLook.detailImage
                        ? activeLook.detailImage
                        : activeLook.modelImage
                    }
                    alt={activeLook.title}
                    initial={{ opacity: 0.4, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.35 }}
                    className="w-full h-full object-cover object-top"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-black/30 pointer-events-none" />

                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] uppercase tracking-widest text-[#e6ca85] backdrop-blur-md">
                    {activeLook.buildLabel}
                  </span>
                  {activeLook.detailImage && (
                    <button
                      type="button"
                      onClick={() => setShowFabricZoom((z) => !z)}
                      className="px-3 py-1 rounded-full bg-black/75 hover:bg-[#c5a059] text-white hover:text-[#08080a] border border-white/15 text-[10px] uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ZoomIn className="h-3 w-3" />
                      <span>{showFabricZoom ? 'Model View' : 'Fabric Detail'}</span>
                    </button>
                  )}
                </div>

                <div className="absolute bottom-5 left-5 right-5">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059]">
                    {activeLook.styleTag}
                  </div>
                  <h2 className="font-serif text-2xl text-[#fbf8f3] mt-0.5">{activeLook.title}</h2>
                </div>
              </div>

              {/* Optional Comparison Model Card */}
              {compareLook && (
                <div className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden border border-white/20 bg-[#0c0b10]">
                  <img
                    src={compareLook.modelImage}
                    alt={compareLook.title}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-black/30 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setCompareLookId(null)}
                    className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/80 border border-white/20 text-[10px] uppercase tracking-wider text-white cursor-pointer"
                  >
                    Close Compare
                  </button>
                  <div className="absolute bottom-5 left-5 right-5">
                    <div className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059]">
                      Compare · ₹{compareLook.totalPrice.toLocaleString('en-IN')}
                    </div>
                    <h3 className="font-serif text-xl text-[#fbf8f3] mt-0.5">
                      {compareLook.title}
                    </h3>
                  </div>
                </div>
              )}
            </div>

            {/* Honest Scope Note */}
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-[11px] text-white/60 flex items-start gap-2">
              <Info className="h-4 w-4 text-[#c5a059] shrink-0 mt-0.5" />
              <span>
                Curated studio styling previews reflect matching studio garment sets rather than personal-photo fit guarantees.
              </span>
            </div>
          </div>

          {/* Right: Look Switcher & Itemized Garment Configurator */}
          <div className="lg:col-span-6 space-y-6">
            {/* Supported Ensemble Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.22em] text-[#c5a059] font-semibold">
                  Select Curated Look ({filteredLooks.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (compareLookId) {
                      setCompareLookId(null)
                    } else {
                      const alt = STUDIO_LOOK_PRESETS.find((l) => l.id !== activeLook.id)
                      if (alt) setCompareLookId(alt.id)
                    }
                  }}
                  className="text-xs text-white/75 hover:text-[#c5a059] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  <span>{compareLookId ? 'Exit Compare' : 'Compare Looks'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {filteredLooks.map((look) => (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => {
                      setActiveLookId(look.id)
                      setShowFabricZoom(false)
                    }}
                    className={`group rounded-2xl border p-2 text-left transition-all cursor-pointer ${
                      activeLook.id === look.id
                        ? 'border-[#c5a059] bg-[#c5a059]/15'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                    }`}
                  >
                    <div className="aspect-[3/4] w-full rounded-xl overflow-hidden mb-2 bg-black/40">
                      <img
                        src={look.modelImage}
                        alt={look.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="text-[11px] font-serif text-[#fbf8f3] line-clamp-1">
                      {look.title}
                    </div>
                    <div className="text-[10px] text-[#e6ca85]">
                      ₹{look.totalPrice.toLocaleString('en-IN')}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Garment Breakdown */}
            <div className="rounded-2xl border border-white/10 bg-[#0d0c12] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="font-serif text-xl text-[#fbf8f3]">Ensemble Garments</h3>
                  <p className="text-xs text-white/55 mt-0.5">{activeLook.description}</p>
                </div>
              </div>

              <div className="space-y-3">
                {activeLook.garments.map((g) => (
                  <div
                    key={g.id}
                    className="p-3.5 rounded-xl bg-white/[0.025] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-[#c5a059]">
                        {g.slot} · {g.brand}
                      </div>
                      <div className="font-serif text-sm text-[#fbf8f3] mt-0.5">{g.name}</div>
                      <div className="text-[11px] text-white/55">
                        {g.color} · {g.material}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-serif text-sm text-[#e6ca85] font-semibold">
                        ₹{g.price.toLocaleString('en-IN')}
                      </span>
                      {g.productSlug && (
                        <Link
                          href={`/products/${g.productSlug}`}
                          className="px-3 py-1.5 rounded-full border border-[#c5a059]/40 hover:bg-[#c5a059] text-[#e6ca85] hover:text-black text-[10px] uppercase tracking-wider font-semibold transition-colors"
                        >
                          Gallery
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Pricing & Actions */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-white/50">
                    Complete Outfit Total
                  </div>
                  <div className="font-serif text-3xl text-[#f3e5ab]">
                    ₹{activeLook.totalPrice.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveOutfit}
                    className="px-4 py-3 rounded-full border border-white/20 hover:border-[#c5a059] text-xs uppercase tracking-wider text-white/85 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bookmark className="h-3.5 w-3.5 text-[#c5a059]" />
                    <span>Save Outfit</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddCompleteLook}
                    className="px-6 py-3 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Add Look to Bag</span>
                  </button>
                </div>
              </div>

              {savedNotice && <p className="text-xs text-[#e6ca85]">{savedNotice}</p>}
              {addedFeedback && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4" /> {addedFeedback}
                  </span>
                  <Link href="/cart" className="underline font-semibold inline-flex items-center gap-1">
                    View Bag <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
