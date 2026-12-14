'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  X,
  PackageCheck,
  MapPin,
  Store,
  Tag,
  Ruler,
  Palette,
  Info,
  ShoppingBag,
  Check,
  ZoomIn,
} from 'lucide-react'
import { InspectableCatalogItem } from '@/data/mallCanonical'
import { ImageWithFallback } from './ImageWithFallback'
import { useCart } from '@/context/CartContext'

interface InteractiveProductInspectorProps {
  item: InspectableCatalogItem | null
  storeName: string
  onClose: () => void
  reducedMotion?: boolean
}

export function InteractiveProductInspector({
  item,
  storeName,
  onClose,
  reducedMotion = false,
}: InteractiveProductInspectorProps) {
  const { addToCart } = useCart()
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined)
  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined)
  const [isZoomed, setIsZoomed] = useState(false)
  const [added, setAdded] = useState(false)

  if (!item) return null

  const activeSize = selectedSize || item.sizes?.[0]
  const activeColor = selectedColor || item.colors?.[0]
  const isRetailProduct =
    item.category !== 'SERVICE' &&
    item.category !== 'DINING' &&
    item.category !== 'ENTERTAINMENT'

  const handleAddToBag = () => {
    addToCart(
      {
        id: item.id,
        name: item.name,
        brand: item.brand,
        category: item.category,
        subCategory: item.subCategory,
        price: item.price,
        originalPrice: item.originalPrice ?? item.price,
        discount: item.discount ?? 0,
        rating: item.rating ?? 0,
        reviewCount: item.reviewCount ?? 0,
        availability: item.availability,
        store: storeName,
        storeId: item.storeId,
        floor: item.floor,
        image: item.image,
        description: item.description,
        tags: item.tags,
        featured: false,
        isNew: false,
        isTrending: false,
        isBestSeller: false,
      },
      1,
      activeSize
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl rounded-3xl bg-[#0c0b11] border border-[#c5a059]/60 shadow-[0_25px_80px_rgba(0,0,0,0.95)] overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product inspection"
          className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-black/75 hover:bg-[#c5a059] text-white hover:text-[#0a0a0c] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Media Stage */}
        <div className="md:col-span-5 relative bg-[#07070a] min-h-[260px] md:min-h-[420px] overflow-hidden group">
          <div
            onClick={() => setIsZoomed((z) => !z)}
            className="w-full h-full cursor-zoom-in relative"
          >
            <ImageWithFallback
              src={item.image}
              alt={item.name}
              category={item.category}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                isZoomed ? 'scale-125' : 'scale-100 group-hover:scale-105'
              }`}
            />
          </div>
          <button
            type="button"
            onClick={() => setIsZoomed((z) => !z)}
            className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] text-white/80 flex items-center gap-1 cursor-pointer"
          >
            <ZoomIn className="h-3 w-3 text-[#c5a059]" />
            <span>{isZoomed ? 'Reset Zoom' : 'Inspect Zoom'}</span>
          </button>

          {item.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/75 border border-[#c5a059]/50 text-[10px] uppercase tracking-widest text-[#e6ca85] font-semibold">
              {item.badge}
            </span>
          )}
        </div>

        {/* Right Verified Product Information */}
        <div className="md:col-span-7 p-6 sm:p-7 overflow-y-auto custom-scrollbar flex flex-col justify-between gap-5">
          <div className="space-y-4">
            {/* Store & Category */}
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-sans uppercase tracking-[0.2em] text-[#c5a059] font-semibold pr-8">
              <Store className="h-3.5 w-3.5" />
              <span>{storeName}</span>
              <span className="text-white/30">·</span>
              <span className="text-white/60">{item.subCategory || item.category}</span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl text-[#fbf8f3] font-light leading-snug">
              {item.name}
            </h3>

            {/* Price & Stock Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex items-baseline gap-2.5">
                <span className="font-serif text-2xl sm:text-3xl text-[#f3e5ab] font-medium">
                  ₹{Number(item.price).toLocaleString('en-IN')}
                </span>
                {item.originalPrice && item.originalPrice > item.price && (
                  <span className="text-xs text-white/40 line-through">
                    ₹{Number(item.originalPrice).toLocaleString('en-IN')}
                  </span>
                )}
                {item.discount && item.discount > 0 ? (
                  <span className="text-[11px] text-rose-400 font-semibold">
                    {item.discount}% Off
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300 font-medium">
                <PackageCheck className="h-3.5 w-3.5" />
                <span>
                  {typeof item.currentStock === 'number'
                    ? `${item.currentStock} ${item.unit || 'pcs'} in stock`
                    : item.availability}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-[#e8e2d8]/80 leading-relaxed">
              {item.description}
            </p>

            {/* Available Sizes (only when present in data) */}
            {item.sizes && item.sizes.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#c5a059] font-semibold mb-2">
                  <Ruler className="h-3 w-3" />
                  <span>Available Sizes</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
                        activeSize === sz
                          ? 'bg-[#c5a059] text-[#0a0a0c] border-[#c5a059] font-bold'
                          : 'bg-white/[0.03] text-white/75 border-white/15 hover:border-[#c5a059]/60'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Available Colors (only when present in data) */}
            {item.colors && item.colors.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#c5a059] font-semibold mb-2">
                  <Palette className="h-3 w-3" />
                  <span>Available Colors</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.colors.map((clr) => (
                    <button
                      key={clr}
                      type="button"
                      onClick={() => setSelectedColor(clr)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
                        activeColor === clr
                          ? 'bg-[#c5a059]/20 text-[#e6ca85] border-[#c5a059] font-semibold'
                          : 'bg-white/[0.03] text-white/75 border-white/15 hover:border-white/30'
                      }`}
                    >
                      {clr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications (DB specs JSON + verified metadata) */}
            {(item.specs || item.sku || item.floor) && (
              <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#c5a059] font-semibold">
                  <Info className="h-3 w-3" />
                  <span>Verified Details & Specifications</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-white/70">
                    <MapPin className="h-3 w-3 text-[#c5a059] shrink-0" />
                    <span className="truncate">{item.floor}</span>
                  </div>
                  {item.sku && (
                    <div className="flex items-center gap-1.5 text-white/70">
                      <Tag className="h-3 w-3 text-[#c5a059] shrink-0" />
                      <span className="truncate">SKU: {item.sku}</span>
                    </div>
                  )}
                  {item.specs &&
                    Object.entries(item.specs).map(([k, v]) => (
                      <div key={k} className="text-white/75 truncate">
                        <span className="text-white/45">{k}:</span> {v}
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2.5">
            {isRetailProduct && (
              <button
                type="button"
                onClick={handleAddToBag}
                disabled={item.currentStock === 0}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:shadow-[0_0_25px_rgba(197,160,89,0.5)] transition-all disabled:opacity-40 cursor-pointer"
              >
                {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                <span>{added ? 'Added to Bag' : 'Add to Shopping Bag'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-5 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/15 text-xs font-semibold text-white uppercase tracking-wider transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

