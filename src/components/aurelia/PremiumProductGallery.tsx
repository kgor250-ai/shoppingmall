'use client'

import React, { useState, useEffect, useCallback } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
} from 'lucide-react'
import { ProductGalleryImage } from '@/data/aureliaEcosystem'
import { ImageWithFallback } from './ImageWithFallback'

interface PremiumProductGalleryProps {
  images: ProductGalleryImage[]
  productName: string
  category: string
  selectedColor?: string
  sequence360Frames?: string[]
  videoUrl?: string | null
}

/**
 * Ultra-premium product gallery:
 * - Prev/Next arrows, horizontal/vertical thumbnails, image counter
 * - Touch swipe, keyboard ArrowLeft/ArrowRight/Escape
 * - Fullscreen lightbox, desktop cursor magnification lens, mobile zoom
 * - Optional genuine frame-based 360 viewer & video tab (hidden if assets unavailable)
 */
export function PremiumProductGallery({
  images,
  productName,
  category,
  selectedColor,
  sequence360Frames = [],
  videoUrl = null,
}: PremiumProductGalleryProps) {
  // Filter gallery by color variant when matching variant photos exist
  const activeImages = React.useMemo(() => {
    if (selectedColor) {
      const matching = images.filter(
        (img) => !img.colorVariant || img.colorVariant.toLowerCase() === selectedColor.toLowerCase()
      )
      if (matching.length > 0) return matching
    }
    return images
  }, [images, selectedColor])

  const [index, setIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isMagnified, setIsMagnified] = useState(false)
  const [lensPos, setLensPos] = useState({ x: 50, y: 50 })
  const [mode, setMode] = useState<'gallery' | '360' | 'video'>('gallery')
  const [frame360, setFrame360] = useState(0)
  const touchStartX = React.useRef<number | null>(null)
  const drag360X = React.useRef<number | null>(null)

  const safeIndex = Math.min(index, Math.max(0, activeImages.length - 1))
  const current = activeImages[safeIndex] || activeImages[0]

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + activeImages.length) % activeImages.length)
  }, [activeImages.length])

  const goNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % activeImages.length)
  }, [activeImages.length])

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
      else if (e.key === 'Escape') {
        setIsFullscreen(false)
        setIsMagnified(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goPrev, goNext])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isMagnified) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setLensPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) })
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || e.changedTouches.length === 0) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (delta > 45) goPrev()
    else if (delta < -45) goNext()
    touchStartX.current = null
  }

  const has360 = sequence360Frames.length >= 4
  const hasVideo = Boolean(videoUrl)

  return (
    <div className="space-y-4">
      {/* Mode Switcher ONLY if genuine 360 sequence or video assets exist */}
      {(has360 || hasVideo) && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('gallery')}
            className={`px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider border cursor-pointer ${
              mode === 'gallery'
                ? 'bg-[#c5a059] text-[#08080a] border-[#c5a059] font-bold'
                : 'bg-white/5 text-white/75 border-white/15'
            }`}
          >
            Gallery ({activeImages.length})
          </button>
          {has360 && (
            <button
              type="button"
              onClick={() => setMode('360')}
              className={`px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider border flex items-center gap-1.5 cursor-pointer ${
                mode === '360'
                  ? 'bg-[#c5a059] text-[#08080a] border-[#c5a059] font-bold'
                  : 'bg-white/5 text-white/75 border-white/15'
              }`}
            >
              <RotateCw className="h-3 w-3" />
              <span>360° View</span>
            </button>
          )}
          {hasVideo && (
            <button
              type="button"
              onClick={() => setMode('video')}
              className={`px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider border cursor-pointer ${
                mode === 'video'
                  ? 'bg-[#c5a059] text-[#08080a] border-[#c5a059] font-bold'
                  : 'bg-white/5 text-white/75 border-white/15'
              }`}
            >
              Film Preview
            </button>
          )}
        </div>
      )}

      {/* Main Viewport */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Vertical Thumbnails on Desktop */}
        {mode === 'gallery' && activeImages.length > 1 && (
          <div className="hidden md:flex md:col-span-2 flex-col gap-2.5 max-h-[540px] overflow-y-auto custom-scrollbar pr-1">
            {activeImages.map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`View ${img.label}`}
                className={`relative aspect-[3/4] w-full rounded-xl overflow-hidden border transition-all cursor-pointer shrink-0 ${
                  safeIndex === i
                    ? 'border-[#c5a059] ring-2 ring-[#c5a059]/35'
                    : 'border-white/10 opacity-65 hover:opacity-100'
                }`}
              >
                <ImageWithFallback
                  src={img.url}
                  alt={img.label}
                  category={category}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Primary Stage */}
        <div
          className={`${
            mode === 'gallery' && activeImages.length > 1 ? 'md:col-span-10' : 'md:col-span-12'
          } relative aspect-[4/5] sm:aspect-[4/4] max-h-[580px] w-full rounded-2xl overflow-hidden border border-white/15 bg-[#0b0a0f] select-none`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setIsMagnified(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {mode === 'video' && videoUrl ? (
            <video
              src={videoUrl}
              poster={current?.url}
              controls
              playsInline
              className="w-full h-full object-cover"
            />
          ) : mode === '360' && has360 ? (
            <div
              onMouseDown={(e) => {
                drag360X.current = e.clientX
              }}
              onMouseMove={(e) => {
                if (drag360X.current === null) return
                const dx = e.clientX - drag360X.current
                if (Math.abs(dx) > 18) {
                  setFrame360((f) => (f + (dx > 0 ? 1 : -1) + sequence360Frames.length) % sequence360Frames.length)
                  drag360X.current = e.clientX
                }
              }}
              onMouseUp={() => {
                drag360X.current = null
              }}
              className="w-full h-full cursor-ew-resize relative"
            >
              <img
                src={sequence360Frames[frame360]}
                alt={`${productName} 360 frame ${frame360 + 1}`}
                className="w-full h-full object-cover"
                draggable={false}
              />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] uppercase tracking-widest text-[#e6ca85]">
                Drag horizontally to rotate · Frame {frame360 + 1}/{sequence360Frames.length}
              </div>
            </div>
          ) : (
            current && (
              <div className="w-full h-full relative overflow-hidden">
                <img
                  src={current.url}
                  alt={`${productName} — ${current.label}`}
                  style={
                    isMagnified
                      ? {
                          transform: 'scale(2)',
                          transformOrigin: `${lensPos.x}% ${lensPos.y}%`,
                        }
                      : undefined
                  }
                  className={`w-full h-full object-cover transition-transform duration-200 ${
                    isMagnified ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                  onClick={() => setIsMagnified((v) => !v)}
                />

                {/* Top Overlay Controls */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] uppercase tracking-widest text-[#e6ca85] backdrop-blur-md">
                    {current.angle} · {safeIndex + 1} / {activeImages.length}
                  </span>

                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => setIsMagnified((v) => !v)}
                      aria-label={isMagnified ? 'Zoom out' : 'Magnify detail'}
                      className="p-2 rounded-full bg-black/75 hover:bg-[#c5a059] text-white hover:text-[#08080a] border border-white/15 transition-colors cursor-pointer"
                    >
                      {isMagnified ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFullscreen(true)}
                      aria-label="Open fullscreen gallery"
                      className="p-2 rounded-full bg-black/75 hover:bg-[#c5a059] text-white hover:text-[#08080a] border border-white/15 transition-colors cursor-pointer"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Prev / Next Arrows */}
                {activeImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-[#c5a059] text-white hover:text-[#08080a] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-[#c5a059] text-white hover:text-[#08080a] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                <div className="absolute bottom-3.5 left-3.5 px-3 py-1 rounded-full bg-black/75 border border-white/10 text-[11px] text-white/80 backdrop-blur-md">
                  {current.label}
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Horizontal Thumbnails on Mobile */}
      {mode === 'gallery' && activeImages.length > 1 && (
        <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-1">
          {activeImages.map((img, i) => (
            <button
              key={`mob-${img.url}-${i}`}
              type="button"
              onClick={() => setIndex(i)}
              className={`w-16 h-20 rounded-xl overflow-hidden border shrink-0 ${
                safeIndex === i ? 'border-[#c5a059]' : 'border-white/10 opacity-60'
              }`}
            >
              <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && current && (
        <div
          className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4"
          onClick={() => setIsFullscreen(false)}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            aria-label="Close fullscreen gallery"
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-[#c5a059] text-white hover:text-black cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="relative max-w-4xl max-h-[82vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={current.url}
              alt={current.label}
              className="max-h-[80vh] w-auto object-contain rounded-xl"
            />
          </div>
          <div className="mt-4 text-xs text-white/75 tracking-wider">
            {productName} · {current.label} ({safeIndex + 1}/{activeImages.length})
          </div>
        </div>
      )}
    </div>
  )
}

