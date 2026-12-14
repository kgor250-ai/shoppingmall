'use client'

import React, { useMemo } from 'react'
import { ArchitecturalHotspot } from '@/data/mallCanonical'

interface SmartStoreMarkersProps {
  hotspots: ArchitecturalHotspot[]
  selectedStoreId: string | null
  hoveredHotspotId: string | null
  zoom: number
  onHoverHotspot: (hotspot: ArchitecturalHotspot | null) => void
  onSelectHotspot: (hotspot: ArchitecturalHotspot, e: React.MouseEvent) => void
  onClusterZoomIn: (centerX: number, centerY: number) => void
}

interface MarkerCluster {
  id: string
  x: number
  y: number
  items: ArchitecturalHotspot[]
}

/**
 * Computes proximity clusters when zoomed out in crowded areas,
 * and calculates collision-free label offsets + SVG leader lines.
 */
function buildClusters(hotspots: ArchitecturalHotspot[], zoom: number): MarkerCluster[] {
  // When zoomed in or few markers, show individual markers cleanly
  if (zoom >= 1.35 || hotspots.length <= 6) {
    return hotspots.map((h) => ({ id: h.id, x: h.x, y: h.y, items: [h] }))
  }

  const threshold = 9.5 // percentage distance threshold in 1024x576 viewBox
  const visited = new Set<string>()
  const clusters: MarkerCluster[] = []

  for (const h of hotspots) {
    if (visited.has(h.id)) continue
    const group = [h]
    visited.add(h.id)

    for (const other of hotspots) {
      if (visited.has(other.id)) continue
      const dx = h.x - other.x
      const dy = h.y - other.y
      if (Math.sqrt(dx * dx + dy * dy) < threshold) {
        group.push(other)
        visited.add(other.id)
      }
    }

    const avgX = group.reduce((sum, item) => sum + item.x, 0) / group.length
    const avgY = group.reduce((sum, item) => sum + item.y, 0) / group.length
    clusters.push({
      id: group.length === 1 ? group[0].id : `cluster-${group.map((g) => g.id).join('-')}`,
      x: avgX,
      y: avgY,
      items: group,
    })
  }

  return clusters
}

function getLabelPlacement(x: number, y: number): {
  dx: number
  dy: number
  alignClass: string
  leaderEndX: number
  leaderEndY: number
} {
  // Keep floating callout inside the 16:9 image bounds with clean leader line
  const placeBelow = y < 24
  const shiftLeft = x > 76
  const shiftRight = x < 24

  const dy = placeBelow ? 42 : -44
  const dx = shiftLeft ? -32 : shiftRight ? 32 : 0

  const alignClass = shiftLeft
    ? '-translate-x-[82%]'
    : shiftRight
    ? '-translate-x-[18%]'
    : '-translate-x-1/2'

  return {
    dx,
    dy,
    alignClass,
    leaderEndX: x * 10.24 + (dx / 100) * 10.24 * 6,
    leaderEndY: y * 5.76 + (placeBelow ? 26 : -26),
  }
}

export function SmartStoreMarkers({
  hotspots,
  selectedStoreId,
  hoveredHotspotId,
  zoom,
  onHoverHotspot,
  onSelectHotspot,
  onClusterZoomIn,
}: SmartStoreMarkersProps) {
  const clusters = useMemo(() => buildClusters(hotspots, zoom), [hotspots, zoom])

  // Inverse scale keeps marker dots crisp instead of inflating excessively at 2.5x zoom
  const markerScale = Math.max(0.58, Math.min(1, 1 / Math.pow(zoom, 0.45)))

  // Determine which single store (selected or hovered) gets a prominent callout with leader line
  const activeCalloutHotspot = useMemo(() => {
    if (hoveredHotspotId) {
      const hov = hotspots.find((h) => h.id === hoveredHotspotId)
      if (hov) return hov
    }
    if (selectedStoreId) {
      return hotspots.find((h) => h.id === selectedStoreId) || null
    }
    return null
  }, [hotspots, hoveredHotspotId, selectedStoreId])

  const calloutPlacement = activeCalloutHotspot
    ? getLabelPlacement(activeCalloutHotspot.x, activeCalloutHotspot.y)
    : null

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Synchronized SVG Layer for Leader Lines & Marker Rings (1024x576 viewBox matches mall-realistic-view.jpg) */}
      <svg
        viewBox="0 0 1024 576"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {activeCalloutHotspot && calloutPlacement && (
          <g>
            <line
              x1={activeCalloutHotspot.x * 10.24}
              y1={activeCalloutHotspot.y * 5.76}
              x2={calloutPlacement.leaderEndX}
              y2={calloutPlacement.leaderEndY}
              stroke="#d4af37"
              strokeWidth={1.6 / Math.max(1, zoom * 0.6)}
              strokeDasharray="3 3"
              strokeOpacity="0.85"
            />
            <circle
              cx={activeCalloutHotspot.x * 10.24}
              cy={activeCalloutHotspot.y * 5.76}
              r={11 / Math.max(1, zoom * 0.55)}
              fill="none"
              stroke="#e6ca85"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
          </g>
        )}
      </svg>

      {/* Interactive Markers */}
      {clusters.map((cluster) => {
        // Multi-store cluster pin
        if (cluster.items.length > 1) {
          const containsSelected = cluster.items.some((i) => i.id === selectedStoreId)
          return (
            <button
              key={cluster.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onClusterZoomIn(cluster.x, cluster.y)
              }}
              style={{
                left: `${cluster.x}%`,
                top: `${cluster.y}%`,
                transform: `translate(-50%, -50%) scale(${markerScale})`,
              }}
              title={`${cluster.items.length} stores in this area — click to zoom`}
              className={`pointer-events-auto absolute min-w-[36px] min-h-[36px] px-2.5 py-1 rounded-full border backdrop-blur-md flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer shadow-xl ${
                containsSelected
                  ? 'bg-[#c5a059] text-[#0a0a0c] border-white font-bold'
                  : 'bg-[#0b0a10]/90 text-[#e6ca85] border-[#c5a059]/60 hover:border-[#ffd700] hover:scale-110'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              <span className="text-[10px] font-sans font-bold tracking-wider">
                +{cluster.items.length}
              </span>
            </button>
          )
        }

        // Single store marker (small, elegant gold beacon)
        const hotspot = cluster.items[0]
        const isSelected = selectedStoreId === hotspot.id
        const isHovered = hoveredHotspotId === hotspot.id
        const showProminentLabel = isSelected || isHovered
        const placement = showProminentLabel ? getLabelPlacement(hotspot.x, hotspot.y) : null

        return (
          <div
            key={hotspot.id}
            style={{
              left: `${hotspot.x}%`,
              top: `${hotspot.y}%`,
              transform: `translate(-50%, -50%) scale(${markerScale})`,
            }}
            className={`pointer-events-auto absolute ${showProminentLabel ? 'z-40' : 'z-20'}`}
          >
            {/* Touch-friendly 36px hit area around compact beacon */}
            <button
              type="button"
              aria-label={`Select ${hotspot.name} on Level ${hotspot.floorId}`}
              onMouseEnter={() => onHoverHotspot(hotspot)}
              onMouseLeave={() => onHoverHotspot(null)}
              onFocus={() => onHoverHotspot(hotspot)}
              onBlur={() => onHoverHotspot(null)}
              onClick={(e) => onSelectHotspot(hotspot, e)}
              className="relative w-9 h-9 flex items-center justify-center cursor-pointer group focus:outline-none"
            >
              {/* Subtle beacon pulse */}
              {isSelected && (
                <span className="absolute inset-1 rounded-full bg-[#d4af37]/35 animate-ping pointer-events-none" />
              )}

              {/* Compact Champagne-Gold Location Marker */}
              <span
                className={`relative flex items-center justify-center rounded-full border transition-all duration-200 shadow-lg ${
                  isSelected
                    ? 'w-5 h-5 bg-gradient-to-br from-[#f3e5ab] to-[#c5a059] border-white ring-4 ring-[#c5a059]/35 scale-110'
                    : isHovered
                    ? 'w-4 h-4 bg-[#e6ca85] border-white scale-110'
                    : 'w-3.5 h-3.5 bg-[#0b0a10]/90 border-[#c5a059] group-hover:bg-[#c5a059] group-hover:scale-125'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSelected || isHovered ? 'bg-[#0a0a0c]' : 'bg-[#e6ca85] group-hover:bg-[#0a0a0c]'
                  }`}
                />
              </span>
            </button>

            {/* Prominent Label ONLY for Selected or Hovered Store */}
            {showProminentLabel && placement && (
              <div
                style={{
                  transform: `translate(${placement.dx}px, ${placement.dy}px)`,
                }}
                className={`pointer-events-none absolute top-1/2 left-1/2 ${placement.alignClass} -translate-y-1/2 whitespace-nowrap bg-[#0a090e]/95 border border-[#c5a059]/75 rounded-xl px-3 py-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.85)] backdrop-blur-xl flex flex-col items-start gap-0.5`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                  <span className="text-[11px] font-serif font-bold text-[#fbf8f3] tracking-wide">
                    {hotspot.name}
                  </span>
                </div>
                <div className="text-[9px] font-sans uppercase tracking-[0.18em] text-[#e6ca85]">
                  {hotspot.floorId === 'G' ? 'Ground' : `Level ${hotspot.floorId}`} · {hotspot.badge}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

