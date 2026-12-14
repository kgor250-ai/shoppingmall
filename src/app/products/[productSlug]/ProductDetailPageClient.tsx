'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Bookmark,
  Check,
  MapPin,
  PackageCheck,
  Ruler,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import { EditorialProduct } from '@/data/aureliaEcosystem'
import { PremiumProductGallery } from '@/components/aurelia/PremiumProductGallery'
import { useCart } from '@/context/CartContext'

interface ProductDetailPageClientProps {
  product: EditorialProduct
  relatedProducts: EditorialProduct[]
  videoUrl?: string | null
}

export function ProductDetailPageClient({
  product,
  relatedProducts,
  videoUrl = null,
}: ProductDetailPageClientProps) {
  const { addToCart } = useCart()
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || '')
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '')
  const [showSizeGuide, setShowSizeGuide] = useState(false)
  const [savedWishlist, setSavedWishlist] = useState(false)
  const [addedToBag, setAddedToBag] = useState(false)
  const [wishlistNotice, setWishlistNotice] = useState<string | null>(null)

  const handleAddToCart = () => {
    addToCart(
      {
        id: product.id,
        name: product.name,
        brand: product.brand,
        category: product.category,
        subCategory: product.collection,
        price: product.price,
        originalPrice: product.mrp,
        discount: product.discountPercent,
        rating: 0,
        reviewCount: 0,
        availability: product.stockCount > 0 ? 'In Stock' : 'Out of Stock',
        store: product.brand,
        storeId: product.storeId,
        floor: product.floorLabel,
        image: product.gallery[0]?.url || '/aurelia/atelier.jpg',
        description: product.description,
        tags: [product.collection],
        featured: true,
        isNew: false,
        isTrending: false,
        isBestSeller: false,
      },
      1,
      selectedSize || undefined
    )
    setAddedToBag(true)
    setTimeout(() => setAddedToBag(false), 1800)
  }

  const handleToggleWishlist = async () => {
    try {
      const res = await fetch('/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TOGGLE_WISHLIST', productId: product.id }),
      })
      if (res.status === 401) {
        setSavedWishlist((w) => !w)
        setWishlistNotice('Saved locally. Sign in to sync across devices.')
        return
      }
      const data = await res.json()
      if (data.success) {
        setSavedWishlist(data.saved)
        setWishlistNotice(data.saved ? 'Added to your account wishlist.' : 'Removed from wishlist.')
      }
    } catch {
      setSavedWishlist((w) => !w)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-white/55">
        <Link href="/explore" className="hover:text-[#c5a059]">
          Mall Explorer
        </Link>
        <span>/</span>
        <Link href={`/stores/${product.storeSlug}`} className="hover:text-[#c5a059]">
          {product.brand}
        </Link>
        <span>/</span>
        <span className="text-[#e6ca85] truncate">{product.name}</span>
      </nav>

      {/* Main 2-Column Editorial Product Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <PremiumProductGallery
            images={product.gallery}
            productName={product.name}
            category={product.category}
            selectedColor={selectedColor}
            videoUrl={videoUrl}
          />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="text-[11px] uppercase tracking-[0.26em] text-[#c5a059] font-semibold">
              {product.brand} · {product.collection}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#fbf8f3] font-light mt-1.5 leading-snug">
              {product.name}
            </h1>
          </div>

          {/* Pricing & Stock */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-3xl text-[#f3e5ab]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.mrp > product.price && (
                <span className="text-sm text-white/40 line-through">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
              )}
              {product.discountPercent > 0 && (
                <span className="text-xs text-rose-400 font-semibold">
                  {product.discountPercent}% Off
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
              <PackageCheck className="h-3.5 w-3.5" />
              <span>{product.stockCount > 0 ? `${product.stockCount} in stock` : 'Out of stock'}</span>
            </span>
          </div>

          <p className="text-sm text-[#e8e2d8]/80 leading-relaxed">{product.description}</p>

          {/* Color Variant Selector */}
          {product.colors.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-widest text-[#c5a059] font-semibold">
                Color: <span className="text-white">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`px-3.5 py-2 rounded-xl border text-xs flex items-center gap-2 cursor-pointer transition-all ${
                      selectedColor === c.name
                        ? 'border-[#c5a059] bg-[#c5a059]/15 text-[#fbf8f3] font-semibold'
                        : 'border-white/15 bg-white/[0.02] text-white/70 hover:border-white/30'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector + Size Guide */}
          {product.sizes.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-[#c5a059] font-semibold">
                  Select Size
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((v) => !v)}
                  className="text-[11px] text-white/70 hover:text-[#c5a059] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Ruler className="h-3 w-3" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[48px] px-3.5 py-2 rounded-xl border text-xs cursor-pointer transition-all ${
                      selectedSize === sz
                        ? 'bg-[#c5a059] text-[#08080a] border-[#c5a059] font-bold'
                        : 'bg-white/[0.03] text-white/75 border-white/15 hover:border-[#c5a059]/50'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {showSizeGuide && (
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/15 text-xs text-white/75 space-y-1">
                  <div className="font-semibold text-[#e6ca85]">Standard Tailoring Guide</div>
                  <div>XS / 38R: Chest 36–38 in · Waist 30–31 in</div>
                  <div>S–M / 40R: Chest 39–40 in · Waist 32–33 in</div>
                  <div>L–XL / 42R–44R: Chest 41–44 in · Waist 34–36 in</div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stockCount <= 0}
              className="flex-1 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-40 cursor-pointer"
            >
              {addedToBag ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
              <span>{addedToBag ? 'Added to Bag' : 'Add to Shopping Bag'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label="Save to wishlist"
              className={`px-5 py-3.5 rounded-full border text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                savedWishlist
                  ? 'border-[#c5a059] bg-[#c5a059]/20 text-[#e6ca85]'
                  : 'border-white/20 bg-white/[0.03] text-white/80 hover:border-[#c5a059]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${savedWishlist ? 'fill-[#c5a059]' : ''}`} />
              <span>{savedWishlist ? 'Saved' : 'Wishlist'}</span>
            </button>
          </div>
          {wishlistNotice && <p className="text-xs text-[#e6ca85]">{wishlistNotice}</p>}

          {/* Material, Care & Specifications */}
          <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3 text-xs">
            <div>
              <span className="text-[#c5a059] uppercase tracking-widest text-[10px] font-semibold block">
                Material & Construction
              </span>
              <p className="text-white/80 mt-0.5">{product.material}</p>
            </div>
            <div>
              <span className="text-[#c5a059] uppercase tracking-widest text-[10px] font-semibold block">
                Care Instructions
              </span>
              <p className="text-white/75 mt-0.5">{product.careInstructions}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="text-white/75">
                  <span className="text-white/45">{k}:</span> {v}
                </div>
              ))}
            </div>
          </div>

          {/* Store Location & Studio Link */}
          <div className="p-4 rounded-2xl border border-[#c5a059]/30 bg-[#0d0c12] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[#c5a059]">
                In-Mall Location
              </div>
              <div className="font-serif text-base text-[#fbf8f3]">{product.brand}</div>
              <div className="text-xs text-white/60 flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3 text-[#c5a059]" />
                <span>{product.floorLabel}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {product.category === 'FASHION' && (
                <Link
                  href="/fashion-studio"
                  className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-[#c5a059] text-white hover:text-black text-[11px] uppercase tracking-wider font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Fashion Studio</span>
                </Link>
              )}
              <Link
                href={`/stores/${product.storeSlug}`}
                className="px-3.5 py-2 rounded-full border border-[#c5a059]/50 text-[#e6ca85] text-[11px] uppercase tracking-wider font-semibold"
              >
                Visit Store
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Related / Complete the Look */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5 pt-6 border-t border-white/10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#c5a059]">
              Complete the Look & Related Pieces
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#fbf8f3] mt-1">
              Curated Pairings
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rp) => (
              <Link
                key={rp.id}
                href={`/products/${rp.slug}`}
                className="group rounded-2xl border border-white/10 hover:border-[#c5a059]/60 bg-[#0d0c12] overflow-hidden transition-all"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-black/50">
                  <img
                    src={rp.gallery[0]?.url}
                    alt={rp.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <div className="text-[10px] uppercase tracking-widest text-[#c5a059]">
                    {rp.brand}
                  </div>
                  <h3 className="font-serif text-sm text-[#fbf8f3] mt-0.5 line-clamp-1">
                    {rp.name}
                  </h3>
                  <div className="text-xs text-[#e6ca85] mt-1">
                    ₹{rp.price.toLocaleString('en-IN')}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
