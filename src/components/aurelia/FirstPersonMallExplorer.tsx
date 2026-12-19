'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Crosshair,
  DoorOpen,
  Eye,
  Footprints,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react'
import { Store3DData } from '@/data/mall3dData'
import {
  DbProductItem,
  InspectableCatalogItem,
  MALL_FLOORS,
  MallFloorCode,
  resolveStoreCatalogItems,
} from '@/data/mallCanonical'
import {
  ManagedAssetRecord,
  getCategoryInteriorTemplate,
  resolveStoreMediaAssets,
} from '@/lib/assets'
import { MallErrorBoundary } from './MallErrorBoundary'
import { InteractiveProductInspector } from './InteractiveProductInspector'
import { ImageWithFallback } from './ImageWithFallback'
import { formatINR } from '@/lib/currency'
import {
  ExternalMoveInput,
  PortalTrigger,
  SpawnPose,
  WalkBounds,
} from './FirstPersonRig'
import {
  CORRIDOR_INNER_R,
  CORRIDOR_OUTER_R,
  StoreBayPlacement,
  computeFloorStorePlacements,
} from './WalkableFloorCorridor3D'
import { getStoreInteriorStations } from './WalkableStoreInterior3D'

const FirstPersonMallCanvas = dynamic(() => import('./FirstPersonMallCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#08080c] flex flex-col items-center justify-center gap-3">
      <div className="w-10 h-10 rounded-full border-2 border-[#c5a059] border-t-transparent animate-spin" />
      <span className="text-[11px] uppercase tracking-[0.25em] text-[#c5a059] font-medium">
        Initializing First-Person 3D Eye View...
      </span>
    </div>
  ),
})

export interface FirstPersonMallExplorerProps {
  floorId: MallFloorCode
  onSelectFloor: (nextFloor: MallFloorCode) => void
  stores: Store3DData[]
  selectedStore: Store3DData | null
  onSelectStore: (store: Store3DData) => void
  enteredStore: Store3DData | null
  onEnterStore: (store: Store3DData | null) => void
  dbProducts?: DbProductItem[]
  dbAssets?: ManagedAssetRecord[]
  onBackToCutaway?: () => void
  cutawayLabel?: string
}

export function FirstPersonMallExplorer({
  floorId,
  onSelectFloor,
  stores,
  selectedStore,
  onSelectStore,
  enteredStore,
  onEnterStore,
  dbProducts = [],
  dbAssets = [],
  onBackToCutaway,
  cutawayLabel = '2.5D Cutaway',
}: FirstPersonMallExplorerProps) {
  const isBasement = floorId === 'P1' || floorId === 'P2'

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [pointerLock, setPointerLock] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [catalogStoreKey, setCatalogStoreKey] = useState<string | null>(null)
  const [inspectedItem, setInspectedItem] = useState<InspectableCatalogItem | null>(null)
  const [extraDbProducts, setExtraDbProducts] = useState<DbProductItem[]>([])
  const [extraAssets, setExtraAssets] = useState<ManagedAssetRecord[]>([])
  const [walkTargetState, setWalkTargetState] = useState<{
    key: string
    point: { x: number; z: number }
  } | null>(null)
  const [spawnOverride, setSpawnOverride] = useState<{
    contextKey: string
    pose: SpawnPose
  } | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const externalInputRef = useRef<ExternalMoveInput>({ forward: 0, strafe: 0, turn: 0 })
  const wasDragRef = useRef<boolean>(false)

  const contextKey = enteredStore ? `in:${floorId}:${enteredStore.id}` : `corridor:${floorId}`
  const walkTarget = walkTargetState?.key === contextKey ? walkTargetState.point : null
  const catalogDrawerOpen = Boolean(enteredStore && catalogStoreKey === enteredStore.id)

  const liveDbProducts = useMemo(() => {
    const map = new Map(dbProducts.map((p) => [p.id, p]))
    for (const p of extraDbProducts) map.set(p.id, p)
    return Array.from(map.values())
  }, [dbProducts, extraDbProducts])

  const liveAssets = useMemo(() => {
    const map = new Map(dbAssets.map((a) => [a.id, a]))
    for (const a of extraAssets) map.set(a.id, a)
    return Array.from(map.values())
  }, [dbAssets, extraAssets])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const raf = requestAnimationFrame(() => setPrefersReducedMotion(mq.matches))
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', handler)
    return () => {
      cancelAnimationFrame(raf)
      mq.removeEventListener('change', handler)
    }
  }, [])

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  // Preload fresh store-scoped DB products & assets when stepping into a store
  useEffect(() => {
    if (!enteredStore) return
    let cancelled = false
    fetch(`/api/mall/explore?storeId=${encodeURIComponent(enteredStore.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        if (Array.isArray(data.products) && data.products.length > 0) {
          setExtraDbProducts((prev) => {
            const map = new Map(prev.map((p) => [p.id, p]))
            for (const p of data.products) map.set(p.id, p)
            return Array.from(map.values())
          })
        }
        if (Array.isArray(data.assets) && data.assets.length > 0) {
          setExtraAssets((prev) => {
            const map = new Map(prev.map((a) => [a.id, a]))
            for (const a of data.assets) map.set(a.id, a)
            return Array.from(map.values())
          })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [enteredStore])

  const storesOnFloor = useMemo(
    () => stores.filter((s) => s.floorId === floorId),
    [stores, floorId]
  )

  const placements: StoreBayPlacement[] = useMemo(
    () => computeFloorStorePlacements(floorId, storesOnFloor),
    [floorId, storesOnFloor]
  )

  // Spawn state tracked declaratively (returning from a shop restores camera outside its doorway)
  const defaultCorridorSpawn: SpawnPose = useMemo(
    () => ({
      key: `floor-${floorId}`,
      x: 0,
      z: isBasement ? 7.8 : 9.4,
      yaw: 0,
      animate: false,
    }),
    [floorId, isBasement]
  )

  const spawnPose: SpawnPose = useMemo(() => {
    if (spawnOverride && spawnOverride.contextKey === contextKey) {
      return spawnOverride.pose
    }
    if (enteredStore) {
      return {
        key: `in-${enteredStore.id}`,
        x: 0,
        z: 5.2,
        yaw: 0,
        animate: false,
      }
    }
    return defaultCorridorSpawn
  }, [spawnOverride, contextKey, enteredStore, defaultCorridorSpawn])

  const [playerPose, setPlayerPose] = useState<{ x: number; z: number; yaw: number }>({
    x: defaultCorridorSpawn.x,
    z: defaultCorridorSpawn.z,
    yaw: defaultCorridorSpawn.yaw,
  })

  const handleTransitionStore = useCallback(
    (nextStore: Store3DData | null) => {
      setWalkTargetState(null)
      setCatalogStoreKey(null)
      if (!nextStore && enteredStore && enteredStore.floorId === floorId) {
        const match = placements.find((p) => p.store.id === enteredStore.id)
        if (match) {
          setSpawnOverride({
            contextKey: `corridor:${floorId}`,
            pose: {
              key: `exit-${enteredStore.id}-${match.store.shopNumber}`,
              x: match.approachX,
              z: match.approachZ,
              yaw: match.approachYaw,
              animate: false,
            },
          })
        }
      } else {
        setSpawnOverride(null)
      }
      onEnterStore(nextStore)
    },
    [enteredStore, floorId, placements, onEnterStore]
  )

  // Interior Catalog + Theme Resolution
  const storeTheme = useMemo(
    () =>
      enteredStore
        ? getCategoryInteriorTemplate(enteredStore.category, enteredStore.id, enteredStore.image)
        : null,
    [enteredStore]
  )

  const storeMedia = useMemo(
    () =>
      enteredStore
        ? resolveStoreMediaAssets(
            enteredStore.id,
            enteredStore.category,
            enteredStore.image,
            liveAssets,
            {
              entranceVideoUrl: (enteredStore as any).entranceVideoUrl,
              interiorImageUrl: (enteredStore as any).interiorImageUrl,
              panoramaImageUrl: (enteredStore as any).panoramaImageUrl,
            }
          )
        : null,
    [enteredStore, liveAssets]
  )

  const storeCatalog = useMemo(
    () =>
      enteredStore
        ? resolveStoreCatalogItems(
            enteredStore,
            liveDbProducts,
            storeMedia?.customProductImages || {}
          )
        : null,
    [enteredStore, liveDbProducts, storeMedia]
  )

  const displayItems: InspectableCatalogItem[] = useMemo(() => {
    if (!enteredStore || !storeCatalog) return []
    const combined: InspectableCatalogItem[] = [...storeCatalog.items]
    const seenIds = new Set(combined.map((i) => i.id))

    const parseInr = (raw?: string): number => {
      if (!raw) return 0
      const digits = raw.replace(/[^\d]/g, '')
      return digits ? Number(digits) : 0
    }

    if (combined.length < 6 && storeCatalog.movies.length > 0) {
      for (const m of storeCatalog.movies) {
        if (seenIds.has(m.id)) continue
        seenIds.add(m.id)
        combined.push({
          id: m.id,
          name: m.title,
          brand: enteredStore.name,
          category: 'ENTERTAINMENT',
          subCategory: m.screen,
          price: 0,
          availability: `${m.availableSeats} seats · ${m.showtimes[0] || 'Check Showtimes'}`,
          store: enteredStore.name,
          storeId: enteredStore.id,
          floor: `Level ${enteredStore.floorId}`,
          image: m.poster,
          description: `${m.genre} · ${m.duration} · Showtimes: ${m.showtimes.join(', ')}`,
          tags: [m.language, m.certificate || 'UA'],
        })
      }
    }

    if (combined.length < 6 && storeCatalog.restaurants.length > 0) {
      for (const rest of storeCatalog.restaurants) {
        for (const dish of rest.signatureDishes) {
          const did = `${rest.id}-${dish.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`
          if (seenIds.has(did)) continue
          seenIds.add(did)
          combined.push({
            id: did,
            name: dish.name,
            brand: rest.name,
            category: 'DINING',
            subCategory: rest.cuisine,
            price: parseInr(dish.price),
            availability: `Prepared Daily · ${rest.hours}`,
            store: enteredStore.name,
            storeId: enteredStore.id,
            floor: rest.floor,
            image: rest.image,
            description: `${dish.desc} — ${rest.name} (${rest.chef})`,
            tags: [rest.cuisine],
          })
        }
      }
    }

    if (combined.length < 6 && storeCatalog.entertainment.length > 0) {
      for (const ent of storeCatalog.entertainment) {
        if (seenIds.has(ent.id)) continue
        seenIds.add(ent.id)
        combined.push({
          id: ent.id,
          name: ent.name,
          brand: enteredStore.name,
          category: 'ENTERTAINMENT',
          subCategory: ent.category,
          price: parseInr(ent.price),
          availability: ent.availability,
          store: enteredStore.name,
          storeId: enteredStore.id,
          floor: ent.floor,
          image: ent.image,
          description: ent.description,
          tags: [ent.timing],
        })
      }
    }

    if (combined.length < 6 && storeCatalog.services.length > 0) {
      for (const srv of storeCatalog.services) {
        if (seenIds.has(srv.id)) continue
        seenIds.add(srv.id)
        combined.push({
          id: srv.id,
          name: srv.name,
          brand: srv.provider || enteredStore.name,
          category: 'SERVICE',
          subCategory: srv.category,
          price: parseInr(srv.price),
          availability: srv.openingHours,
          store: enteredStore.name,
          storeId: enteredStore.id,
          floor: srv.floor,
          image: srv.image,
          description: srv.description,
          tags: [srv.category],
        })
      }
    }

    return combined
  }, [enteredStore, storeCatalog])

  const interiorStations = useMemo(
    () => getStoreInteriorStations(displayItems),
    [displayItems]
  )

  // Bounds & Walk-in Portals
  const bounds: WalkBounds = useMemo(() => {
    if (enteredStore) {
      return { mode: 'box', minX: -6.4, maxX: 6.4, minZ: -5.4, maxZ: 6.95 }
    }
    if (isBasement) {
      return { mode: 'box', minX: -14.8, maxX: 14.8, minZ: -9.6, maxZ: 9.8 }
    }
    return {
      mode: 'ring',
      minRadius: CORRIDOR_INNER_R + 0.65,
      maxRadius: CORRIDOR_OUTER_R - 0.75,
    }
  }, [enteredStore, isBasement])

  const portals: PortalTrigger[] = useMemo(() => {
    if (enteredStore) {
      return [{ id: 'EXIT_STORE', x: 0, z: 6.85, radius: 1.05 }]
    }
    return placements.map((p) => ({
      id: p.store.id,
      x: p.portalX,
      z: p.portalZ,
      radius: 1.35,
    }))
  }, [enteredStore, placements])

  // Proximity detection for bottom HUD prompt
  const nearestCorridorBay = useMemo(() => {
    if (enteredStore || placements.length === 0) return null
    let best: { placement: StoreBayPlacement; dist: number } | null = null
    for (const p of placements) {
      const d = Math.hypot(playerPose.x - p.portalX, playerPose.z - p.portalZ)
      if (!best || d < best.dist) {
        best = { placement: p, dist: d }
      }
    }
    return best
  }, [enteredStore, placements, playerPose])

  const nearestProductStation = useMemo(() => {
    if (!enteredStore || interiorStations.length === 0) return null
    let best: { item: InspectableCatalogItem; dist: number } | null = null
    for (const s of interiorStations) {
      const d = Math.hypot(playerPose.x - s.x, playerPose.z - s.z)
      if (!best || d < best.dist) {
        best = { item: s.item, dist: d }
      }
    }
    return best
  }, [enteredStore, interiorStations, playerPose])

  const handleEnterPortal = useCallback(
    (portalId: string) => {
      if (portalId === 'EXIT_STORE') {
        handleTransitionStore(null)
        return
      }
      const found = placements.find((p) => p.store.id === portalId)?.store
      if (found) {
        onSelectStore(found)
        handleTransitionStore(found)
      }
    },
    [placements, onSelectStore, handleTransitionStore]
  )

  const handleInteractNearest = useCallback(() => {
    if (inspectedItem) {
      setInspectedItem(null)
      return
    }
    if (enteredStore) {
      if (nearestProductStation && nearestProductStation.dist < 4.2) {
        setInspectedItem(nearestProductStation.item)
      } else if (Math.hypot(playerPose.x, playerPose.z - 6.85) < 3.4) {
        handleTransitionStore(null)
      }
      return
    }
    if (nearestCorridorBay && nearestCorridorBay.dist < 7.2) {
      onSelectStore(nearestCorridorBay.placement.store)
      handleTransitionStore(nearestCorridorBay.placement.store)
    }
  }, [
    inspectedItem,
    enteredStore,
    nearestProductStation,
    nearestCorridorBay,
    playerPose,
    handleTransitionStore,
    onSelectStore,
  ])

  const handleWalkToPlacement = useCallback(
    (placement: StoreBayPlacement) => {
      onSelectStore(placement.store)
      setWalkTargetState(null)
      setSpawnOverride({
        contextKey,
        pose: {
          key: `approach-${placement.store.id}-${Date.now()}`,
          x: placement.approachX,
          z: placement.approachZ,
          yaw: placement.approachYaw,
          animate: true,
        },
      })
    },
    [onSelectStore, contextKey]
  )

  const handleResetView = useCallback(() => {
    setWalkTargetState(null)
    if (enteredStore) {
      setSpawnOverride({
        contextKey,
        pose: {
          key: `reset-in-${enteredStore.id}-${Date.now()}`,
          x: 0,
          z: 5.2,
          yaw: 0,
          animate: true,
        },
      })
    } else {
      setSpawnOverride({
        contextKey,
        pose: {
          ...defaultCorridorSpawn,
          key: `reset-fl-${floorId}-${Date.now()}`,
          animate: true,
        },
      })
    }
  }, [enteredStore, contextKey, defaultCorridorSpawn, floorId])

  const toggleFullscreen = () => {
    if (!containerRef.current) return
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  const floorSpec = MALL_FLOORS.find((f) => f.code === floorId)

  const setHoldMove = (patch: Partial<ExternalMoveInput>) => {
    externalInputRef.current = { ...externalInputRef.current, ...patch }
  }

  const radarSize = 108
  const radarScale = isBasement ? 2.6 : 2.95

  return (
    <MallErrorBoundary
      fallbackTitle="3D First-Person View Unavailable"
      onReset={onBackToCutaway}
    >
      <div
        ref={containerRef}
        className="relative w-full h-full bg-[#07070a] text-[#fbf8f3] select-none overflow-hidden"
      >
        {/* Fullscreen / Embedded 3D WebGL Canvas */}
        <FirstPersonMallCanvas
          floorId={floorId}
          enteredStore={enteredStore}
          placements={placements}
          allStores={stores}
          spawnPose={spawnPose}
          bounds={bounds}
          walkTarget={walkTarget}
          onClearWalkTarget={() => setWalkTargetState(null)}
          onFloorClick={(x, z) => setWalkTargetState({ key: contextKey, point: { x, z } })}
          playerPose={playerPose}
          onPoseUpdate={setPlayerPose}
          portals={portals}
          onEnterPortal={handleEnterPortal}
          onInteractNearest={handleInteractNearest}
          externalInputRef={externalInputRef}
          wasDragRef={wasDragRef}
          selectedStoreId={selectedStore?.id || null}
          onSelectStore={onSelectStore}
          onEnterStore={(s) => handleTransitionStore(s)}
          onSwitchFloor={(fl) => {
            setSpawnOverride(null)
            handleTransitionStore(null)
            onSelectFloor(fl)
          }}
          storeItems={displayItems}
          storeTheme={storeTheme}
          storeInteriorImage={
            storeMedia?.interiorImage || storeTheme?.defaultInteriorImage || '/aurelia/atelier.jpg'
          }
          selectedStationId={inspectedItem?.id || null}
          onInspectItem={(item) => setInspectedItem(item)}
          onExitToCorridor={() => handleTransitionStore(null)}
          controlsDisabled={Boolean(inspectedItem) || catalogDrawerOpen}
          reducedMotion={prefersReducedMotion}
          pointerLockRequested={pointerLock}
          onPointerLockChange={setPointerLock}
        />

        {/* Subtle Top Center Crosshair Reticle when using FPS Look */}
        {pointerLock && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <div className="w-2 h-2 rounded-full border border-[#d4af37]/90 bg-[#d4af37]/30 shadow" />
          </div>
        )}

        {/* TOP HUD BAR: Breadcrumbs, Floor Badge, Store Quick-Walk Pills & Fullscreen */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-30 flex flex-wrap items-start justify-between gap-2">
          {/* Left Navigation Cluster */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {enteredStore ? (
              <button
                type="button"
                onClick={() => handleTransitionStore(null)}
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] text-[11px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-all"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Exit to {floorSpec?.label || `Level ${floorId}`}</span>
              </button>
            ) : (
              onBackToCutaway && (
                <button
                  type="button"
                  onClick={onBackToCutaway}
                  className="px-3.5 py-1.5 rounded-full bg-[#0a0a0f]/90 hover:bg-[#c5a059] text-[#e6ca85] hover:text-black border border-[#c5a059]/45 text-[11px] font-semibold uppercase tracking-wider shadow-lg flex items-center gap-1.5 backdrop-blur-xl transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{cutawayLabel}</span>
                </button>
              )
            )}

            <div className="px-3 py-1.5 rounded-full bg-[#0a0a0f]/90 border border-white/15 backdrop-blur-xl flex items-center gap-2 text-[11px]">
              <Eye className="h-3.5 w-3.5 text-[#c5a059]" />
              <span className="font-serif text-[#fbf8f3] font-medium truncate max-w-[180px] sm:max-w-[260px]">
                {enteredStore
                  ? `${enteredStore.name} · ${enteredStore.shopNumber}`
                  : `${floorSpec?.label || `Level ${floorId}`} Promenade`}
              </span>
              <span className="hidden md:inline text-[9px] font-mono text-[#c5a059]/80 uppercase">
                1.68m Eye View
              </span>
            </div>
          </div>

          {/* Right Action Cluster */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            {enteredStore && (
              <button
                type="button"
                onClick={() => setCatalogStoreKey(enteredStore.id)}
                className="px-3 py-1.5 rounded-full bg-[#0a0a0f]/90 hover:bg-[#c5a059]/20 border border-[#c5a059]/60 text-[#f3e5ab] text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 backdrop-blur-xl cursor-pointer transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#c5a059]" />
                <span>Catalog & Bookings ({displayItems.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPointerLock((v) => !v)}
              title="Toggle mouse-lock first-person look (Press Esc anytime to unlock)"
              className={`hidden sm:flex px-2.5 py-1.5 rounded-full border text-[10px] uppercase tracking-wider items-center gap-1.5 backdrop-blur-xl cursor-pointer transition-colors ${
                pointerLock
                  ? 'bg-[#c5a059] text-black border-white font-bold'
                  : 'bg-[#0a0a0f]/90 text-white/75 border-white/15 hover:border-[#c5a059]/50'
              }`}
            >
              <Crosshair className="h-3 w-3" />
              <span>{pointerLock ? 'FPS Locked' : 'FPS Look'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetView}
              title="Reset eye position"
              className="w-8 h-8 rounded-full bg-[#0a0a0f]/90 border border-white/15 text-white/80 hover:text-[#e6ca85] hover:border-[#c5a059]/60 flex items-center justify-center backdrop-blur-xl cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen 3D Walk"
              className="w-8 h-8 rounded-full bg-[#0a0a0f]/90 border border-white/15 text-white/80 hover:text-[#e6ca85] hover:border-[#c5a059]/60 flex items-center justify-center backdrop-blur-xl cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* QUICK-WALK SHOP BAR (Corridor Mode — Click any shop on this floor to walk right up to it!) */}
        {!enteredStore && placements.length > 0 && (
          <div className="pointer-events-auto absolute top-14 left-3 right-3 z-20 flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
            <span className="shrink-0 text-[9px] uppercase tracking-[0.2em] text-[#c5a059] bg-black/75 border border-[#c5a059]/30 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Footprints className="h-3 w-3" /> Walk to Shop:
            </span>
            {placements.map((pl) => {
              const active = selectedStore?.id === pl.store.id
              return (
                <button
                  key={pl.store.id}
                  type="button"
                  onClick={() => handleWalkToPlacement(pl)}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-medium border backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#c5a059]/25 border-[#c5a059] text-[#fae8c8]'
                      : 'bg-[#0a0a0f]/80 border-white/10 text-white/75 hover:border-[#c5a059]/50 hover:text-white'
                  }`}
                >
                  <Store className="h-3 w-3 text-[#c5a059]" />
                  <span>{pl.store.name}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* BOTTOM HUD ROW: Touch Walk Pad + Context Prompt + Live Mini-Radar */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-30 flex items-end justify-between gap-3">
          {/* Bottom-Left: Touch & Trackpad Walk Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-[#0a0a0f]/85 border border-white/15 rounded-2xl p-1.5 backdrop-blur-xl shadow-xl">
            <button
              type="button"
              onPointerDown={() => setHoldMove({ turn: 1 })}
              onPointerUp={() => setHoldMove({ turn: 0 })}
              onPointerLeave={() => setHoldMove({ turn: 0 })}
              title="Turn Left"
              className="w-8 h-8 rounded-xl bg-white/5 hover:bg-[#c5a059]/25 text-white/80 flex items-center justify-center cursor-pointer active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onPointerDown={() => setHoldMove({ forward: 1 })}
                onPointerUp={() => setHoldMove({ forward: 0 })}
                onPointerLeave={() => setHoldMove({ forward: 0 })}
                title="Walk Forward (W)"
                className="w-8 h-7 rounded-lg bg-[#c5a059]/20 hover:bg-[#c5a059]/40 border border-[#c5a059]/40 text-[#fae8c8] flex items-center justify-center cursor-pointer active:scale-95"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={() => setHoldMove({ forward: -1 })}
                onPointerUp={() => setHoldMove({ forward: 0 })}
                onPointerLeave={() => setHoldMove({ forward: 0 })}
                title="Walk Backward (S)"
                className="w-8 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-white/75 flex items-center justify-center cursor-pointer active:scale-95"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onPointerDown={() => setHoldMove({ turn: -1 })}
              onPointerUp={() => setHoldMove({ turn: 0 })}
              onPointerLeave={() => setHoldMove({ turn: 0 })}
              title="Turn Right"
              className="w-8 h-8 rounded-xl bg-white/5 hover:bg-[#c5a059]/25 text-white/80 flex items-center justify-center cursor-pointer active:scale-95"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Bottom-Center: Nearest Store / Product Context Action OR Control Guide */}
          <div className="flex flex-col items-center gap-1.5">
            {!enteredStore && nearestCorridorBay && nearestCorridorBay.dist < 6.8 ? (
              <button
                type="button"
                onClick={() => {
                  onSelectStore(nearestCorridorBay.placement.store)
                  handleTransitionStore(nearestCorridorBay.placement.store)
                }}
                className="pointer-events-auto px-4 py-2 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] text-xs font-bold uppercase tracking-wider shadow-[0_0_25px_rgba(212,175,55,0.55)] hover:scale-[1.03] transition-all flex items-center gap-2 cursor-pointer"
              >
                <DoorOpen className="h-4 w-4" />
                <span>Enter {nearestCorridorBay.placement.store.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/20">Press E</span>
              </button>
            ) : enteredStore && nearestProductStation && nearestProductStation.dist < 4.0 ? (
              <button
                type="button"
                onClick={() => setInspectedItem(nearestProductStation.item)}
                className="pointer-events-auto px-4 py-2 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] text-xs font-bold uppercase tracking-wider shadow-[0_0_25px_rgba(212,175,55,0.55)] hover:scale-[1.03] transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span className="max-w-[200px] truncate">
                  Inspect {nearestProductStation.item.name}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/20">E</span>
              </button>
            ) : null}

            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0a0a0f]/85 border border-white/10 text-[10px] text-white/65 backdrop-blur-xl">
              <Compass className="h-3 w-3 text-[#c5a059]" />
              <span>
                Drag view to look · WASD or Click floor to walk · Walk into or click any door to enter
              </span>
            </div>
          </div>

          {/* Bottom-Right: Live Circular Floor Mini-Radar */}
          <div className="pointer-events-auto hidden sm:flex flex-col items-center bg-[#0a0a0f]/90 border border-[#c5a059]/35 rounded-2xl p-2 backdrop-blur-xl shadow-2xl">
            <div
              className="relative rounded-full border border-white/15 bg-black/60 overflow-hidden"
              style={{ width: radarSize, height: radarSize }}
            >
              {/* Inner Atrium Void Ring */}
              {!enteredStore && !isBasement && (
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c5a059]/35 bg-[#c5a059]/5"
                  style={{
                    width: CORRIDOR_INNER_R * 2 * radarScale,
                    height: CORRIDOR_INNER_R * 2 * radarScale,
                  }}
                />
              )}

              {/* Store Dots in Corridor Mode OR Product Dots Inside Store */}
              {!enteredStore
                ? placements.map((pl) => {
                    const rx = radarSize / 2 + pl.x * radarScale
                    const ry = radarSize / 2 + pl.z * radarScale
                    const active = selectedStore?.id === pl.store.id
                    return (
                      <button
                        key={pl.store.id}
                        type="button"
                        onClick={() => handleWalkToPlacement(pl)}
                        title={`Walk to ${pl.store.name}`}
                        style={{ left: rx, top: ry }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-125 cursor-pointer ${
                          active
                            ? 'w-3 h-3 bg-[#f3e5ab] ring-2 ring-[#c5a059]'
                            : 'w-2 h-2 bg-[#c5a059]'
                        }`}
                      />
                    )
                  })
                : interiorStations.map((st) => {
                    const rx = radarSize / 2 + st.x * 5.4
                    const ry = radarSize / 2 + st.z * 5.4
                    return (
                      <button
                        key={st.item.id}
                        type="button"
                        onClick={() => setInspectedItem(st.item)}
                        title={st.item.name}
                        style={{ left: rx, top: ry }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#c5a059] hover:scale-125 cursor-pointer"
                      />
                    )
                  })}

              {/* Player Position & Heading Cone */}
              <div
                style={{
                  left: radarSize / 2 + playerPose.x * (enteredStore ? 5.4 : radarScale),
                  top: radarSize / 2 + playerPose.z * (enteredStore ? 5.4 : radarScale),
                  transform: `translate(-50%, -50%) rotate(${-playerPose.yaw}rad)`,
                }}
                className="absolute pointer-events-none"
              >
                <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-b-[11px] border-l-transparent border-r-transparent border-b-emerald-400 drop-shadow" />
              </div>
            </div>
            <span className="text-[9px] uppercase tracking-widest text-[#c5a059] mt-1 font-semibold flex items-center gap-1">
              <Layers className="h-2.5 w-2.5" />
              {enteredStore ? 'Interior Map' : `Level ${floorId} Radar`}
            </span>
          </div>
        </div>

        {/* IN-STORE FULL CATALOG & BOOKING DRAWER OVERLAY */}
        {enteredStore && catalogDrawerOpen && storeCatalog && (
          <div
            className="absolute inset-0 z-40 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setCatalogStoreKey(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[86vh] rounded-3xl bg-[#0d0c12] border border-[#c5a059]/60 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059] font-semibold">
                    {enteredStore.category} · Suite {enteredStore.shopNumber}
                  </span>
                  <h3 className="font-serif text-xl text-[#fbf8f3]">{enteredStore.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/stores/${enteredStore.id}`}
                    className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#c5a059] text-white hover:text-black text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
                  >
                    <span>Full Page</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCatalogStoreKey(null)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                <p className="text-xs text-white/70 leading-relaxed">{enteredStore.description}</p>

                {displayItems.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 text-center text-xs text-white/60">
                    Walk around the showroom or visit dedicated booking modules for live reservations and experiences.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {displayItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCatalogStoreKey(null)
                          setInspectedItem(item)
                        }}
                        className="p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-[#c5a059]/60 flex items-center gap-3 text-left transition-all cursor-pointer"
                      >
                        <ImageWithFallback
                          src={item.image}
                          alt={item.name}
                          category={item.category}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-serif text-sm text-[#fbf8f3] truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#e6ca85] font-semibold mt-0.5">
                            {item.price > 0 ? formatINR(item.price) : item.subCategory}
                          </div>
                          <div className="text-[10px] text-emerald-400 mt-0.5">
                            {item.availability}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Interactive Product Inspector Modal */}
        <InteractiveProductInspector
          item={inspectedItem}
          storeName={enteredStore?.name || ''}
          onClose={() => setInspectedItem(null)}
          reducedMotion={prefersReducedMotion}
        />
      </div>
    </MallErrorBoundary>
  )
}
