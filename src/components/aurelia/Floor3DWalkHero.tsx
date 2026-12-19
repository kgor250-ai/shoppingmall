'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, Image as ImageIcon, Layers } from 'lucide-react'
import { Store3DData } from '@/data/mall3dData'
import { DbProductItem, MALL_FLOORS, MallFloorCode } from '@/data/mallCanonical'
import { ManagedAssetRecord } from '@/lib/assets'
import { FirstPersonMallExplorer } from './FirstPersonMallExplorer'

interface Floor3DWalkHeroProps {
  initialFloorId: MallFloorCode
  bannerImage: string
  floorLabel: string
  floorSubtitle: string
  isBasement: boolean
  initialStores: Store3DData[]
  initialDbProducts?: DbProductItem[]
  initialDbAssets?: ManagedAssetRecord[]
}

export function Floor3DWalkHero({
  initialFloorId,
  bannerImage,
  floorLabel,
  floorSubtitle,
  isBasement,
  initialStores,
  initialDbProducts = [],
  initialDbAssets = [],
}: Floor3DWalkHeroProps) {
  const router = useRouter()
  const [floorId, setFloorId] = useState<MallFloorCode>(initialFloorId)
  const [stores, setStores] = useState<Store3DData[]>(initialStores)
  const [dbProducts, setDbProducts] = useState<DbProductItem[]>(initialDbProducts)
  const [dbAssets, setDbAssets] = useState<ManagedAssetRecord[]>(initialDbAssets)
  const [selectedStore, setSelectedStore] = useState<Store3DData | null>(
    () => initialStores.find((s) => s.floorId === initialFloorId) || null
  )
  const [enteredStore, setEnteredStore] = useState<Store3DData | null>(null)
  const [showPhotoBanner, setShowPhotoBanner] = useState(false)

  // Sync live DB products, stores & custom assets once
  useEffect(() => {
    let cancelled = false
    fetch('/api/mall/explore')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        if (Array.isArray(data.products)) setDbProducts(data.products)
        if (Array.isArray(data.assets)) setDbAssets(data.assets)
        if (Array.isArray(data.stores) && data.stores.length > 0) {
          setStores((prev) => {
            const existingIds = new Set(prev.map((s) => s.id))
            const additions = data.stores.filter((s: Store3DData) => !existingIds.has(s.id))
            return additions.length > 0 ? [...prev, ...additions] : prev
          })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const activeFloorMeta = MALL_FLOORS.find((f) => f.code === floorId)

  const handleFloorChange = (nextFloor: MallFloorCode) => {
    setFloorId(nextFloor)
    setEnteredStore(null)
    const firstOnFloor = stores.find((s) => s.floorId === nextFloor) || null
    setSelectedStore(firstOnFloor)
    router.replace(`/mall/floor/${nextFloor}`, { scroll: false })
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#c5a059]">
            <Layers className="h-3.5 w-3.5" />
            <span>
              {(activeFloorMeta?.isBasement ?? isBasement)
                ? 'Subterranean Deck · 3D Eye View'
                : 'Circular Atrium Level · First-Person Walk'}
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-[#fbf8f3] mt-0.5">
            {activeFloorMeta?.label || floorLabel}
          </h1>
          <p className="text-xs sm:text-sm text-[#e8e2d8]/70 mt-0.5">
            {activeFloorMeta?.subtitle || floorSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPhotoBanner((v) => !v)}
          className="px-4 py-2 rounded-full border border-[#c5a059]/45 bg-white/[0.04] hover:bg-[#c5a059] text-[#e6ca85] hover:text-black text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
        >
          {showPhotoBanner ? (
            <>
              <Eye className="h-3.5 w-3.5" />
              <span>Launch First-Person 3D Walk</span>
            </>
          ) : (
            <>
              <ImageIcon className="h-3.5 w-3.5" />
              <span>View Architectural Render</span>
            </>
          )}
        </button>
      </div>

      {showPhotoBanner ? (
        <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0c0b10] h-72 sm:h-96">
          <img
            src={bannerImage}
            alt={activeFloorMeta?.label || floorLabel}
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#c5a059]">
                Architectural Cutaway Overview
              </p>
              <p className="font-serif text-2xl text-[#fbf8f3] mt-1">
                {activeFloorMeta?.label || floorLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPhotoBanner(false)}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-black text-xs font-bold uppercase tracking-wider cursor-pointer shadow-lg"
            >
              Walk {activeFloorMeta?.label || floorLabel} in 3D →
            </button>
          </div>
        </div>
      ) : (
        <div className="relative rounded-3xl overflow-hidden border border-[#c5a059]/35 bg-[#07070a] h-[520px] sm:h-[600px] lg:h-[640px] shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
          <FirstPersonMallExplorer
            floorId={floorId}
            onSelectFloor={handleFloorChange}
            stores={stores}
            selectedStore={selectedStore}
            onSelectStore={setSelectedStore}
            enteredStore={enteredStore}
            onEnterStore={setEnteredStore}
            dbProducts={dbProducts}
            dbAssets={dbAssets}
            onBackToCutaway={() => setShowPhotoBanner(true)}
            cutawayLabel="Floor Banner"
          />
        </div>
      )}
    </section>
  )
}
