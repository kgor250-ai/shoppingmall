'use client'

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import gsap from 'gsap'
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  MousePointer2,
  Zap,
} from 'lucide-react'
import { Store3DData, mall3DStores } from '@/data/mall3dData'
import {
  ARCHITECTURAL_HOTSPOTS,
  ArchitecturalHotspot,
  DbProductItem,
  MALL_FLOORS,
  buildCanonicalArchitecturalStores,
} from '@/data/mallCanonical'
import { ManagedAssetRecord, VERIFIED_LOCAL_ASSETS } from '@/lib/assets'
import { SmartStoreMarkers } from './SmartStoreMarkers'
import { BasementDeckView } from './BasementDeckView'
import { CinematicStoreExplorer } from './CinematicStoreExplorer'
import { MallErrorBoundary } from './MallErrorBoundary'

export interface RealisticMallArchitecturalViewProps {
  selectedFloor?: string
  onSelectFloor?: (floor: string) => void
  selectedCategory?: string | null
  onClearCategory?: () => void
  selectedStore: Store3DData | null
  onSelectStore: (store: Store3DData) => void
  combinedStores: Store3DData[]
  dbProducts?: DbProductItem[]
  dbAssets?: ManagedAssetRecord[]
  onOpenStoreModal?: (store: Store3DData) => void
  onEnterStore?: (store: Store3DData) => void
  enteredStore?: Store3DData | null
  onExitStore?: () => void
}

export function RealisticMallArchitecturalView({
  selectedFloor = 'ALL',
  onSelectFloor,
  selectedCategory,
  onClearCategory,
  selectedStore,
  onSelectStore,
  combinedStores,
  dbProducts = [],
  dbAssets = [],
  onEnterStore,
  enteredStore,
  onExitStore,
}: RealisticMallArchitecturalViewProps) {
  const [zoom, setZoom] = useState<number>(1)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const [hoveredHotspot, setHoveredHotspot] = useState<ArchitecturalHotspot | null>(null)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [imageLoaded, setImageLoaded] = useState<boolean>(false)
  const [imageFailed, setImageFailed] = useState<boolean>(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false)
  const [lowPerfMode, setLowPerfMode] = useState<boolean>(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const pinchDistRef = useRef<number | null>(null)
  const animStateRef = useRef<{ zoom: number; x: number; y: number }>({ zoom: 1, x: 0, y: 0 })

  // Respect user reduced-motion preference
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

  // Track fullscreen changes via Escape key
  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', handleFsChange)
    return () => document.removeEventListener('fullscreenchange', handleFsChange)
  }, [])

  // Resolve primary mall architectural image from DB Asset Management or verified local asset
  const mallImageUrl = useMemo(() => {
    const custom = dbAssets.find(
      (a) => a.isActive && a.scope === 'MALL' && a.assetType === 'MALL_IMAGE' && a.url?.trim()
    )
    return custom?.url || VERIFIED_LOCAL_ASSETS.mallArchitecture
  }, [dbAssets])

  // Smooth GSAP camera tween helper
  const animateCameraTo = useCallback(
    (targetZoom: number, targetX: number, targetY: number, duration = 0.65) => {
      const clampedZoom = Math.max(1, Math.min(2.8, targetZoom))
      if (prefersReducedMotion || lowPerfMode) {
        animStateRef.current = { zoom: clampedZoom, x: targetX, y: targetY }
        setZoom(clampedZoom)
        setPan({ x: targetX, y: targetY })
        return
      }

      gsap.killTweensOf(animStateRef.current)
      gsap.to(animStateRef.current, {
        zoom: clampedZoom,
        x: targetX,
        y: targetY,
        duration,
        ease: 'power3.out',
        onUpdate: () => {
          setZoom(Number(animStateRef.current.zoom.toFixed(3)))
          setPan({
            x: Math.round(animStateRef.current.x),
            y: Math.round(animStateRef.current.y),
          })
        },
      })
    },
    [prefersReducedMotion, lowPerfMode]
  )

  // Center and zoom smoothly when floor changes
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (selectedFloor === 'P1' || selectedFloor === 'P2') {
        animateCameraTo(1, 0, 0, 0.3)
        return
      }
      const spec = MALL_FLOORS.find((f) => f.code === selectedFloor)
      if (spec) {
        const containerH = containerRef.current?.clientHeight || 640
        const panYPx = (spec.focusPanY / 100) * containerH * 0.6
        animateCameraTo(spec.focusZoom, 0, panYPx, 0.65)
      } else {
        animateCameraTo(1, 0, 0, 0.65)
      }
    })
    return () => cancelAnimationFrame(raf)
  }, [selectedFloor, animateCameraTo])

  // Build visible hotspots strictly matching floor & category rules
  const visibleHotspots = useMemo(() => {
    // Upper architectural view NEVER renders P1 or P2 hotspots
    const isBasement = selectedFloor === 'P1' || selectedFloor === 'P2'
    return ARCHITECTURAL_HOTSPOTS.filter((h) => {
      if (isBasement) {
        return h.floorId === selectedFloor
      }
      if (h.floorId === 'P1' || h.floorId === 'P2') {
        return false
      }
      const matchFloor = selectedFloor === 'ALL' || h.floorId === selectedFloor
      const matchCategory =
        !selectedCategory ||
        selectedCategory === 'ALL' ||
        h.category.toUpperCase() === selectedCategory.toUpperCase()
      return matchFloor && matchCategory
    })
  }, [selectedFloor, selectedCategory])

  const canonicalFallbackStores = useMemo(() => buildCanonicalArchitecturalStores(), [])

  const resolveStore = useCallback(
    (hotspot: ArchitecturalHotspot): Store3DData => {
      const found = combinedStores.find((s) => s.id === hotspot.id)
      if (found) return found
      const canonical = canonicalFallbackStores.find((s) => s.id === hotspot.id)
      if (canonical) return canonical
      const fallback = mall3DStores.find((s) => s.id === hotspot.id)
      if (fallback) return fallback
      return {
        id: hotspot.id,
        name: hotspot.name,
        tagline: hotspot.badge,
        category: hotspot.category,
        floorId: hotspot.floorId,
        wing: hotspot.wing,
        shopNumber: hotspot.shopNumber,
        modelPosition: [0, 0, 0],
        description: `Welcome to ${hotspot.name} at AURELIA Luxury Mall.`,
        image: VERIFIED_LOCAL_ASSETS.mallArchitecture,
        rating: 4.7,
        reviewCount: 0,
        hours: '10:00 AM – 10:00 PM',
        currentOffers: ['Exclusive AURELIA Privilege Access'],
        tags: [hotspot.category],
      }
    },
    [combinedStores, canonicalFallbackStores]
  )

  const handleHotspotClick = (hotspot: ArchitecturalHotspot, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const store = resolveStore(hotspot)
    onSelectStore(store)

    // Smoothly zoom/pan toward selected hotspot on upper levels
    if (hotspot.floorId !== 'P1' && hotspot.floorId !== 'P2' && containerRef.current) {
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight
      const targetZoom = Math.max(zoom, 1.7)
      const offsetX = ((50 - hotspot.x) / 100) * w * 0.7
      const offsetY = ((50 - hotspot.y) / 100) * h * 0.7
      animateCameraTo(targetZoom, offsetX, offsetY, 0.55)
    }
  }

  const handleExploreHotspot = (hotspot: ArchitecturalHotspot) => {
    const store = resolveStore(hotspot)
    onSelectStore(store)
    onEnterStore?.(store)
  }

  // Clamp pan within reasonable bounds
  const clampPan = (x: number, y: number, currentZoom: number) => {
    const maxPanX = Math.max(0, (currentZoom - 1) * 420)
    const maxPanY = Math.max(40, (currentZoom - 1) * 280 + 80)
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    }
  }

  // Mouse Drag + 2.5D CSS Perspective Parallax
  const handleMouseDown = (e: React.MouseEvent) => {
    if (enteredStore || selectedFloor === 'P1' || selectedFloor === 'P2') return
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (enteredStore || selectedFloor === 'P1' || selectedFloor === 'P2') return

    if (isDragging) {
      const clamped = clampPan(
        e.clientX - dragStartRef.current.x,
        e.clientY - dragStartRef.current.y,
        zoom
      )
      animStateRef.current.x = clamped.x
      animStateRef.current.y = clamped.y
      setPan(clamped)
      return
    }

    // Subtle 2.5D mouse parallax tilt
    if (!prefersReducedMotion && !lowPerfMode && tiltRef.current && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width - 0.5
      const ny = (e.clientY - rect.top) / rect.height - 0.5
      gsap.to(tiltRef.current, {
        rotateY: nx * 3.2,
        rotateX: -ny * 2.4,
        duration: 0.45,
        ease: 'power2.out',
      })
    }
  }

  const handleMouseUpOrLeave = () => {
    setIsDragging(false)
    if (tiltRef.current && !prefersReducedMotion && !lowPerfMode) {
      gsap.to(tiltRef.current, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power2.out' })
    }
  }

  // Touch drag & pinch-zoom
  const handleTouchStart = (e: React.TouchEvent) => {
    if (enteredStore || selectedFloor === 'P1' || selectedFloor === 'P2') return
    if (e.touches.length === 1) {
      setIsDragging(true)
      dragStartRef.current = {
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y,
      }
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      pinchDistRef.current = Math.hypot(dx, dy)
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (enteredStore || selectedFloor === 'P1' || selectedFloor === 'P2') return
    if (e.touches.length === 1 && isDragging) {
      const clamped = clampPan(
        e.touches[0].clientX - dragStartRef.current.x,
        e.touches[0].clientY - dragStartRef.current.y,
        zoom
      )
      animStateRef.current.x = clamped.x
      animStateRef.current.y = clamped.y
      setPan(clamped)
    } else if (e.touches.length === 2 && pinchDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      const delta = (dist - pinchDistRef.current) * 0.006
      pinchDistRef.current = dist
      const nextZoom = Math.max(1, Math.min(2.8, zoom + delta))
      animStateRef.current.zoom = nextZoom
      setZoom(Number(nextZoom.toFixed(2)))
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    pinchDistRef.current = null
  }

  const handleZoomIn = () => animateCameraTo(zoom + 0.35, pan.x, pan.y, 0.35)
  const handleZoomOut = () => {
    const nextZoom = Math.max(1, zoom - 0.35)
    if (nextZoom <= 1.05) {
      animateCameraTo(1, 0, 0, 0.35)
    } else {
      const clamped = clampPan(pan.x, pan.y, nextZoom)
      animateCameraTo(nextZoom, clamped.x, clamped.y, 0.35)
    }
  }
  const handleReset = () => {
    onSelectFloor?.('ALL')
    onClearCategory?.()
    animateCameraTo(1, 0, 0, 0.5)
  }

  const handleClusterZoomIn = (cx: number, cy: number) => {
    const w = containerRef.current?.clientWidth || 800
    const h = containerRef.current?.clientHeight || 500
    const offsetX = ((50 - cx) / 100) * w * 0.6
    const offsetY = ((50 - cy) / 100) * h * 0.6
    animateCameraTo(Math.max(1.65, zoom + 0.5), offsetX, offsetY, 0.5)
  }

  const toggleFullscreen = () => {
    if (!containerRef.current) return
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  // Active floor band for SVG highlight
  const activeFloorSpec = useMemo(
    () => MALL_FLOORS.find((f) => f.code === selectedFloor && !f.isBasement) || null,
    [selectedFloor]
  )

  // ── EXPLORE STORE INTERIOR VIEW (Pure 2.5D, Never Black Screen) ──────────
  if (enteredStore) {
    return (
      <MallErrorBoundary
        fallbackTitle="Store Interior Interrupted"
        onReset={() => onExitStore?.()}
      >
        <CinematicStoreExplorer
          key={enteredStore.id}
          store={enteredStore}
          dbProducts={dbProducts}
          dbAssets={dbAssets}
          onReturnToMall={() => onExitStore?.()}
          reducedMotion={prefersReducedMotion}
          lowPerfMode={lowPerfMode}
        />
      </MallErrorBoundary>
    )
  }

  // ── BASEMENT PARKING VIEWS (P1 / P2) ─────────────────────────────────────
  if (selectedFloor === 'P1' || selectedFloor === 'P2') {
    return (
      <MallErrorBoundary fallbackTitle="Basement Deck View Interrupted">
        <BasementDeckView
          floorId={selectedFloor}
          hotspots={visibleHotspots}
          selectedStore={selectedStore}
          onSelectHotspot={(h) => handleHotspotClick(h)}
          onExploreHotspot={handleExploreHotspot}
          onSelectFloor={(f) => onSelectFloor?.(f)}
          reducedMotion={prefersReducedMotion}
        />
      </MallErrorBoundary>
    )
  }

  // ── MAIN 2.5D ARCHITECTURAL MALL IMAGE ENGINE ────────────────────────────
  return (
    <MallErrorBoundary fallbackTitle="Interactive Mall Map Interrupted" onReset={handleReset}>
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onDoubleClick={handleReset}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ perspective: '1400px' }}
        className={`w-full h-full relative overflow-hidden bg-[#07070a] select-none flex items-center justify-center ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Active Category Filter Pill */}
        {selectedCategory && (
          <div className="absolute top-3 right-3 z-30 flex items-center gap-2 bg-[#0a0a0e]/90 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-[#c5a059]/60 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#c5a059]" />
            <span className="text-[11px] font-serif text-[#fbf8f3]">
              Filter: <strong className="text-[#e6ca85] uppercase">{selectedCategory}</strong>
            </span>
            {onClearCategory && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onClearCategory()
                }}
                className="ml-1 text-[10px] text-white/70 hover:text-white px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 uppercase tracking-wider font-bold cursor-pointer"
              >
                Show All
              </button>
            )}
          </div>
        )}

        {/* Loading Skeleton until primary architectural image finishes */}
        {!imageLoaded && !imageFailed && (
          <div className="absolute inset-0 z-10 bg-[#08080c] animate-pulse flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-[#c5a059] border-t-transparent animate-spin" />
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#c5a059]">
              Loading Aurelia Architecture...
            </span>
          </div>
        )}

        {/* Zoom + Pan + 2.5D Perspective Stage */}
        <div
          ref={tiltRef}
          className="w-full h-full flex items-center justify-center will-change-transform"
        >
          <div
            ref={stageRef}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="relative w-full max-w-[1360px] aspect-[16/9] shrink-0 will-change-transform"
          >
            {/* Main Architectural Image */}
            {!imageFailed ? (
              <img
                src={mallImageUrl}
                alt="Aurelia Luxury Shopping Mall Interactive Architecture"
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  setImageFailed(true)
                  setImageLoaded(true)
                }}
                className="w-full h-full object-cover rounded-xl pointer-events-none drop-shadow-[0_24px_60px_rgba(0,0,0,0.95)]"
                draggable={false}
              />
            ) : (
              <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#14121b] to-[#08080c] border border-[#c5a059]/30 flex items-center justify-center text-xs text-white/60">
                Architectural Blueprint Fallback Active
              </div>
            )}

            {/* Synchronized SVG Floor Highlight & Architectural Grid Overlay (1024x576 viewBox) */}
            <svg
              viewBox="0 0 1024 576"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
            >
              {activeFloorSpec &&
                activeFloorSpec.bandTopPct !== undefined &&
                activeFloorSpec.bandHeightPct !== undefined && (
                  <g>
                    {/* Subtle dim mask above active floor */}
                    <rect
                      x={0}
                      y={0}
                      width={1024}
                      height={(activeFloorSpec.bandTopPct / 100) * 576}
                      fill="rgba(5, 5, 8, 0.58)"
                    />
                    {/* Subtle dim mask below active floor */}
                    <rect
                      x={0}
                      y={((activeFloorSpec.bandTopPct + activeFloorSpec.bandHeightPct) / 100) * 576}
                      width={1024}
                      height={
                        576 -
                        ((activeFloorSpec.bandTopPct + activeFloorSpec.bandHeightPct) / 100) * 576
                      }
                      fill="rgba(5, 5, 8, 0.58)"
                    />
                    {/* Glowing Champagne Gold Floor Band */}
                    <rect
                      x={18}
                      y={(activeFloorSpec.bandTopPct / 100) * 576}
                      width={988}
                      height={(activeFloorSpec.bandHeightPct / 100) * 576}
                      rx={14}
                      fill="rgba(212, 175, 55, 0.06)"
                      stroke="#d4af37"
                      strokeWidth={2}
                      strokeOpacity={0.75}
                    />
                  </g>
                )}
            </svg>

            {/* Quick Clickable Architectural Floor Pills (Left Edge of Image) */}
            <div className="hidden sm:flex flex-col gap-1.5 absolute left-2.5 top-[14%] bottom-[14%] justify-between z-20 pointer-events-auto">
              {MALL_FLOORS.filter((f) => !f.isBasement).map((fl) => {
                const active = selectedFloor === fl.code
                return (
                  <button
                    key={fl.code}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectFloor?.(fl.code)
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-left backdrop-blur-md transition-all cursor-pointer ${
                      active
                        ? 'bg-[#c5a059] text-[#0a0a0c] border-white shadow-[0_0_15px_rgba(197,160,89,0.65)] font-bold'
                        : 'bg-[#0a0a0e]/80 text-[#fbf8f3]/80 border-white/15 hover:border-[#c5a059]/60'
                    }`}
                  >
                    <div className="text-[10px] leading-tight font-semibold">{fl.label}</div>
                  </button>
                )
              })}
            </div>

            {/* Smart Store Markers (Collision Detection, Clustering, Leader Lines, Inverse Scaling) */}
            <SmartStoreMarkers
              hotspots={visibleHotspots}
              selectedStoreId={selectedStore?.id || null}
              hoveredHotspotId={hoveredHotspot?.id || null}
              zoom={zoom}
              onHoverHotspot={setHoveredHotspot}
              onSelectHotspot={handleHotspotClick}
              onClusterZoomIn={handleClusterZoomIn}
            />
          </div>
        </div>

        {/* Bottom HUD Controls: Performance Mode, Drag Hint, Zoom, Reset, Fullscreen */}
        <div className="absolute bottom-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          {/* Left: Low-Perf / Reduced-Motion Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLowPerfMode((v) => !v)
            }}
            title="Toggle lightweight animation mode for lower-power devices"
            className={`pointer-events-auto px-3 py-1.5 rounded-full border backdrop-blur-md text-[10px] font-sans uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
              lowPerfMode
                ? 'bg-[#c5a059]/25 border-[#c5a059] text-[#e6ca85]'
                : 'bg-[#0a0a0e]/85 border-white/10 text-white/60 hover:text-white'
            }`}
          >
            <Zap className="h-3 w-3 text-[#c5a059]" />
            <span className="hidden sm:inline">{lowPerfMode ? 'Lite Mode On' : '2.5D Mode'}</span>
          </button>

          {/* Center: Drag & Zoom Hint */}
          <div className="hidden md:flex items-center gap-2 bg-[#0a0a0e]/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 text-[11px] text-white/65">
            <MousePointer2 className="h-3.5 w-3.5 text-[#c5a059]" />
            <span>Drag to pan · Click gold beacons to explore</span>
          </div>

          {/* Right: Zoom, Reset, Fullscreen */}
          <div className="pointer-events-auto flex items-center gap-1 bg-[#0a0a0e]/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 shadow-lg">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleZoomOut()
              }}
              aria-label="Zoom out"
              title="Zoom Out"
              className="w-7 h-7 rounded-full hover:bg-white/10 text-[#fbf8f3] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="text-[10px] font-mono text-[#e6ca85] px-1 min-w-[36px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleZoomIn()
              }}
              aria-label="Zoom in"
              title="Zoom In"
              className="w-7 h-7 rounded-full hover:bg-white/10 text-[#fbf8f3] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <div className="w-[1px] h-4 bg-white/15 mx-0.5" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleReset()
              }}
              aria-label="Reset view"
              title="Reset View"
              className="w-7 h-7 rounded-full hover:bg-white/10 text-[#fbf8f3] flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                toggleFullscreen()
              }}
              aria-label="Toggle fullscreen"
              title="Toggle Fullscreen"
              className="w-7 h-7 rounded-full hover:bg-white/10 text-[#fbf8f3] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </MallErrorBoundary>
  )
}
