'use client'

import React, { useState, useMemo } from 'react'
import Image from 'next/image'
import {
  ArrowRight,
  Sparkles,
  Filter,
  Search,
  Tag,
  Star,
  ChevronDown,
  CheckCircle,
  ShoppingBag,
  SlidersHorizontal,
  X,
  Check,
  TrendingUp,
  Percent,
} from 'lucide-react'
import { allStores } from '@/data/stores'
import { allProducts } from '@/data/products'
import { Store, Product } from '@/data/types'
import { useCart } from '@/context/CartContext'
import { ProductDetailModal } from './ProductDetailModal'

export type BrandData = Store
export const luxuryBrandsList = allStores

interface StoreDiscoveryProps {
  onSelectStore: (store: Store) => void
  onSelectProduct?: (product: Product) => void
}

const CATEGORY_ICONS: Record<string, string> = {
  ALL: '✨',
  FASHION: '👗',
  ELECTRONICS: '📱',
  BEAUTY: '💄',
  JEWELLERY: '💎',
  GROCERY: '🛒',
  SPORTS: '⚽',
  KIDS: '🧸',
  ENTERTAINMENT: '🍿',
  DINING: '🍽️',
}

export function StoreDiscovery({ onSelectStore, onSelectProduct }: StoreDiscoveryProps) {
  const { addToCart, setIsCartOpen } = useCart()
  const [viewMode, setViewMode] = useState<'stores' | 'products'>('stores')
  const [activeCategory, setActiveCategory] = useState('ALL')
  const [activeSubCategory, setActiveSubCategory] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [priceFilter, setPriceFilter] = useState('ALL')
  const [specialFilter, setSpecialFilter] = useState<'ALL' | 'NEW' | 'TRENDING' | 'BESTSELLER' | 'OFFERS'>('ALL')
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount'>('featured')
  const [visibleCount, setVisibleCount] = useState(12)
  const [selectedProductInternal, setSelectedProductInternal] = useState<Product | null>(null)
  const [addedProductId, setAddedProductId] = useState<string | null>(null)

  React.useEffect(() => {
    const handleHash = () => {
      if (typeof window === 'undefined') return
      const hash = window.location.hash.toLowerCase()
      if (hash === '#products') {
        setViewMode('products')
      } else if (hash === '#stores') {
        setViewMode('stores')
      }
    }

    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  const categories = [
    'ALL',
    'FASHION',
    'ELECTRONICS',
    'BEAUTY',
    'JEWELLERY',
    'GROCERY',
    'SPORTS',
    'KIDS',
    'ENTERTAINMENT',
    'DINING',
  ]

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allProducts.length }
    for (const cat of categories) {
      if (cat === 'ALL') continue
      counts[cat] = allProducts.filter((p) => {
        if (cat === 'KIDS') return p.category === 'KIDS' || p.storeId === 'kids-play-zone'
        if (cat === 'ENTERTAINMENT') return p.category === 'ENTERTAINMENT' || p.storeId === 'kids-play-zone'
        return p.category === cat
      }).length
    }
    return counts
  }, [])

  // Dynamic subcategories based on activeCategory
  const availableSubcategories = useMemo(() => {
    if (activeCategory === 'ALL') {
      const set = new Set(allProducts.map((p) => p.subCategory))
      return ['ALL', ...Array.from(set).slice(0, 10)]
    }
    const filtered = allProducts.filter((p) => {
      if (activeCategory === 'KIDS') return p.category === 'KIDS' || p.storeId === 'kids-play-zone'
      if (activeCategory === 'ENTERTAINMENT') return p.category === 'ENTERTAINMENT' || p.storeId === 'kids-play-zone'
      return p.category === activeCategory
    })
    const set = new Set(filtered.map((p) => p.subCategory))
    return ['ALL', ...Array.from(set)]
  }, [activeCategory])

  // Filtered Stores
  const filteredBrands = useMemo(() => {
    return allStores.filter((b) => {
      const matchesCategory =
        activeCategory === 'ALL' ||
        b.category === activeCategory ||
        (activeCategory === 'KIDS' && (b.category === 'KIDS' || b.id === 'kids-play-zone')) ||
        (activeCategory === 'ENTERTAINMENT' && (b.category === 'ENTERTAINMENT' || b.id === 'kids-play-zone'))
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.floor.toLowerCase().includes(q)
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, searchQuery])

  // Filtered and Sorted Products
  const filteredProducts = useMemo(() => {
    const result = allProducts.filter((p) => {
      // Category filter
      const matchesCategory =
        activeCategory === 'ALL' ||
        p.category === activeCategory ||
        (activeCategory === 'KIDS' && (p.category === 'KIDS' || p.storeId === 'kids-play-zone')) ||
        (activeCategory === 'ENTERTAINMENT' && (p.category === 'ENTERTAINMENT' || p.storeId === 'kids-play-zone'))

      // SubCategory filter
      const matchesSubCategory =
        activeSubCategory === 'ALL' || p.subCategory === activeSubCategory

      // Search query (multi-word match)
      const q = searchQuery.toLowerCase().trim()
      let matchesSearch = true
      if (q) {
        const words = q.split(/\s+/)
        const searchableText = `${p.name} ${p.brand} ${p.category} ${p.subCategory} ${p.store} ${p.tags.join(' ')}`.toLowerCase()
        matchesSearch = words.every((w) => searchableText.includes(w))
      }

      // Price filter
      let matchesPrice = true
      if (priceFilter === 'UNDER_1000') matchesPrice = p.price < 1000
      else if (priceFilter === '1000_5000') matchesPrice = p.price >= 1000 && p.price <= 5000
      else if (priceFilter === '5000_20000') matchesPrice = p.price > 5000 && p.price <= 20000
      else if (priceFilter === 'ABOVE_20000') matchesPrice = p.price > 20000

      // Special highlight filter
      let matchesSpecial = true
      if (specialFilter === 'NEW') matchesSpecial = p.isNew
      else if (specialFilter === 'TRENDING') matchesSpecial = p.isTrending
      else if (specialFilter === 'BESTSELLER') matchesSpecial = p.isBestSeller
      else if (specialFilter === 'OFFERS') matchesSpecial = p.discount > 0

      return matchesCategory && matchesSubCategory && matchesSearch && matchesPrice && matchesSpecial
    })

    // Sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price)
    } else if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    } else if (sortBy === 'discount') {
      result.sort((a, b) => (b.discount || 0) - (a.discount || 0))
    } else {
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    }

    return result
  }, [activeCategory, activeSubCategory, searchQuery, priceFilter, specialFilter, sortBy])

  const handleProductClick = (prod: Product) => {
    if (onSelectProduct) {
      onSelectProduct(prod)
    } else {
      setSelectedProductInternal(prod)
    }
  }

  const handleQuickAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation()
    addToCart(product, 1)
    setAddedProductId(product.id)
    setTimeout(() => {
      setAddedProductId(null)
    }, 2000)
  }

  const isAnyFilterActive =
    activeCategory !== 'ALL' ||
    activeSubCategory !== 'ALL' ||
    searchQuery.trim() !== '' ||
    priceFilter !== 'ALL' ||
    specialFilter !== 'ALL' ||
    sortBy !== 'featured'

  const resetAllFilters = () => {
    setActiveCategory('ALL')
    setActiveSubCategory('ALL')
    setSearchQuery('')
    setPriceFilter('ALL')
    setSpecialFilter('ALL')
    setSortBy('featured')
    setVisibleCount(12)
  }

  return (
    <section id="stores" className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#09080d] relative overflow-hidden">
      <div id="products" className="absolute -top-24" />
      <div id="categories" className="absolute -top-24" />
      <div className="max-w-7xl mx-auto">
        {/* Dynamic Context Breadcrumbs Trail */}
        <div className="mb-6 md:mb-8 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/5">
          <nav aria-label="Catalog breadcrumb navigation" className="flex items-center gap-2 text-xs font-sans tracking-wider text-[#e8e2d8]/60">
            <a href="#hero" className="hover:text-[#c5a059] transition-colors">Home</a>
            <span>→</span>
            {activeCategory !== 'ALL' ? (
              <>
                <button
                  onClick={() => {
                    setActiveCategory('ALL')
                    window.location.hash = viewMode === 'products' ? '#products' : '#stores'
                  }}
                  className="hover:text-[#c5a059] transition-colors cursor-pointer"
                >
                  Categories
                </button>
                <span>→</span>
                <span className="text-[#c5a059] font-medium capitalize" aria-current="page">
                  {activeCategory.toLowerCase()}
                </span>
              </>
            ) : viewMode === 'products' ? (
              <span className="text-[#c5a059] font-medium" aria-current="page">Products</span>
            ) : (
              <span className="text-[#c5a059] font-medium" aria-current="page">Stores</span>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {isAnyFilterActive && (
              <button
                onClick={resetAllFilters}
                className="text-[11px] font-sans text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <X className="h-3 w-3" />
                <span>Reset Filters</span>
              </button>
            )}
            <span className="text-[11px] font-sans tracking-widest uppercase text-[#c5a059]/70 hidden sm:inline">
              Aurelia Directory
            </span>
          </div>
        </div>

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 md:mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.32em] text-[#c5a059] mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Editorial Directory & Marketplace</span>
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#fbf8f3] font-light tracking-wide uppercase mb-3">
            The Collection
          </h2>
          <div className="w-16 h-[1px] bg-[#c5a059] mx-auto mb-4" />
          <p className="text-xs sm:text-sm md:text-base text-[#e8e2d8]/70 font-sans font-light tracking-wide px-4">
            Explore 30+ exceptional flagship maisons and 150+ verified catalog items across Fashion, Electronics, Beauty, Jewellery, Sports, Kids, and Grocery.
          </p>
        </div>

        {/* View Switcher: Stores vs Products Catalog */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md max-w-full overflow-x-auto">
            <button
              onClick={() => {
                setViewMode('stores')
                setVisibleCount(12)
                if (typeof window !== 'undefined') window.location.hash = '#stores'
              }}
              className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-sans tracking-[0.16em] uppercase transition-all duration-300 font-semibold cursor-pointer whitespace-nowrap ${
                viewMode === 'stores'
                  ? 'bg-[#c5a059] text-[#0a0a0c] shadow-lg shadow-[#c5a059]/25'
                  : 'text-[#e8e2d8]/70 hover:text-white'
              }`}
            >
              Flagship Stores ({filteredBrands.length})
            </button>
            <button
              onClick={() => {
                setViewMode('products')
                setVisibleCount(12)
                if (typeof window !== 'undefined') window.location.hash = '#products'
              }}
              className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-sans tracking-[0.16em] uppercase transition-all duration-300 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                viewMode === 'products'
                  ? 'bg-[#c5a059] text-[#0a0a0c] shadow-lg shadow-[#c5a059]/25'
                  : 'text-[#e8e2d8]/70 hover:text-white'
              }`}
            >
              <span>Product Catalog</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                viewMode === 'products' ? 'bg-[#0a0a0c] text-[#e6ca85]' : 'bg-white/10 text-white'
              }`}>
                {filteredProducts.length}
              </span>
            </button>
          </div>
        </div>

        {/* Search Bar & Quick Categories */}
        <div className="space-y-4 mb-8">
          {/* Main Search Input */}
          <div className="relative w-full max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#c5a059]" />
            <input
              type="text"
              placeholder={
                viewMode === 'stores'
                  ? 'Search flagship stores, boutiques, floor or brand...'
                  : 'Search products by name, brand (Nike, Apple, Zara), category, tag...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-10 py-3.5 rounded-full bg-white/[0.04] border border-[#c5a059]/30 hover:border-[#c5a059]/60 focus:border-[#c5a059] focus:outline-none text-xs sm:text-sm text-[#fbf8f3] placeholder-[#e8e2d8]/40 font-sans tracking-wide shadow-lg transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-[#e8e2d8]/50 hover:text-white transition-colors"
                title="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category Tabs Pill (Touch Friendly, Horizontally Scrollable on Mobile) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none touch-pan-x -mx-4 px-4 sm:mx-0 sm:px-0">
            {categories.map((cat) => {
              const isSelected = activeCategory === cat
              const icon = CATEGORY_ICONS[cat] || '✨'
              const count = categoryCounts[cat] || 0
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat)
                    setActiveSubCategory('ALL')
                    setVisibleCount(12)
                  }}
                  className={`px-3.5 py-2 rounded-full text-[11px] font-sans tracking-wider uppercase transition-all duration-300 whitespace-nowrap flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${
                    isSelected
                      ? 'bg-[#c5a059] text-[#0a0a0c] font-semibold shadow-lg shadow-[#c5a059]/25'
                      : 'bg-white/[0.03] text-[#e8e2d8]/70 hover:text-[#fbf8f3] hover:bg-white/[0.08] border border-white/5'
                  }`}
                >
                  <span>{icon}</span>
                  <span>{cat}</span>
                  {viewMode === 'products' && cat !== 'ALL' && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-black/20 text-[#0a0a0c]' : 'bg-white/10 text-[#e8e2d8]/60'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Secondary Subcategory, Price Filters & Sorting (In Products Mode) */}
        {viewMode === 'products' && (
          <div className="space-y-4 mb-10 p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            {/* Subcategory Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none touch-pan-x">
              <span className="text-[10px] font-sans uppercase tracking-widest text-[#c5a059] whitespace-nowrap mr-1 flex-shrink-0">
                Subcategory:
              </span>
              {availableSubcategories.map((sub) => (
                <button
                  key={sub}
                  onClick={() => {
                    setActiveSubCategory(sub)
                    setVisibleCount(12)
                  }}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-sans tracking-wider transition-all whitespace-nowrap flex-shrink-0 cursor-pointer ${
                    activeSubCategory === sub
                      ? 'bg-[#e6ca85] text-[#0a0a0c] font-bold shadow-sm'
                      : 'bg-white/[0.04] text-[#e8e2d8]/70 hover:text-white border border-white/5'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* Quick Filter Attributes (Badges, Price, Sorting) */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/5 text-xs font-sans">
              {/* Highlight Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest text-[#e8e2d8]/50">Curations:</span>
                {[
                  { key: 'ALL', label: 'All Items' },
                  { key: 'NEW', label: '✨ New Arrivals' },
                  { key: 'TRENDING', label: '🔥 Trending' },
                  { key: 'BESTSELLER', label: '⭐ Best Sellers' },
                  { key: 'OFFERS', label: '🏷️ On Sale' },
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setSpecialFilter(item.key as any)}
                    className={`px-3 py-1 rounded-full text-[10px] transition-all cursor-pointer ${
                      specialFilter === item.key
                        ? 'bg-[#c5a059]/20 text-[#e6ca85] border border-[#c5a059]/50 font-medium'
                        : 'text-[#e8e2d8]/60 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Price Filter & Sort Dropdowns */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Price Select */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-widest text-[#e8e2d8]/50">Price:</span>
                  <select
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value)}
                    className="bg-[#121118] border border-white/10 rounded-full px-3 py-1 text-[11px] text-[#fbf8f3] font-sans focus:outline-none focus:border-[#c5a059] cursor-pointer"
                  >
                    <option value="ALL">All Prices</option>
                    <option value="UNDER_1000">Under ₹1,000</option>
                    <option value="1000_5000">₹1,000 – ₹5,000</option>
                    <option value="5000_20000">₹5,000 – ₹20,000</option>
                    <option value="ABOVE_20000">₹20,000 & Above</option>
                  </select>
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-widest text-[#e8e2d8]/50">Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-[#121118] border border-white/10 rounded-full px-3 py-1 text-[11px] text-[#fbf8f3] font-sans focus:outline-none focus:border-[#c5a059] cursor-pointer"
                  >
                    <option value="featured">Featured Curations</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Customer Rating</option>
                    <option value="discount">Biggest Discount (%)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 01: VIEW MODE = STORES ── */}
        {viewMode === 'stores' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredBrands.slice(0, visibleCount).map((brand) => (
                <div
                  key={brand.id}
                  onClick={() => onSelectStore(brand)}
                  className="group relative h-[380px] sm:h-[420px] rounded-3xl overflow-hidden cursor-pointer bg-[#110f17] border border-white/10 transition-all duration-700 hover:border-[#c5a059]/60 hover:shadow-[0_15px_40px_rgba(0,0,0,0.8)]"
                >
                  {/* Background Imagery */}
                  <div className="absolute inset-0">
                    <Image
                      src={brand.image}
                      alt={brand.name}
                      fill
                      className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-110"
                      onError={(e) => {
                        e.currentTarget.src = '/aurelia/atelier.jpg'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/50 to-transparent opacity-90 transition-opacity duration-700 group-hover:opacity-85" />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors duration-700" />
                  </div>

                  {/* Top Tag Badges */}
                  <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-10">
                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[9px] uppercase tracking-[0.24em] font-sans text-[#c5a059]">
                      {brand.category}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-sans tracking-widest text-[#e8e2d8]/80 bg-black/50 backdrop-blur-md px-2.5 py-0.5 rounded-full">
                      {brand.floor.split('·')[0]}
                    </span>
                  </div>

                  {/* Bottom Editorial Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 z-10 flex flex-col justify-end">
                    <div className="w-0 h-[1.5px] bg-gradient-to-r from-[#e6ca85] to-[#c5a059] mb-3 transition-all duration-500 ease-out group-hover:w-16" />

                    <div className="transform transition-transform duration-500 ease-out group-hover:-translate-y-1">
                      <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#c5a059] block mb-1">
                        {brand.floor}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#fbf8f3] font-light tracking-wide mb-1.5">
                        {brand.name}
                      </h3>
                      <p className="text-xs text-[#e8e2d8]/70 font-sans font-light line-clamp-2">
                        {brand.tagline}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/10 text-xs font-sans uppercase tracking-[0.22em] text-[#e8e2d8] opacity-80 group-hover:opacity-100 group-hover:text-[#e6ca85] transition-all duration-300">
                      <span>Explore Maison</span>
                      <ArrowRight className="h-4 w-4 transform transition-transform duration-300 group-hover:translate-x-2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredBrands.length === 0 && (
              <div className="text-center py-20 text-[#e8e2d8]/50 text-sm font-sans bg-white/[0.01] rounded-3xl border border-white/5 space-y-3">
                <p>No flagship stores match &ldquo;{searchQuery}&rdquo; in {activeCategory}.</p>
                <button
                  onClick={resetAllFilters}
                  className="px-5 py-2 rounded-full bg-[#c5a059]/20 border border-[#c5a059]/40 text-xs text-[#e6ca85] uppercase tracking-wider"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {filteredBrands.length > visibleCount && (
              <div className="text-center mt-12 sm:mt-14">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                  className="px-8 py-3.5 rounded-full border border-white/20 bg-white/5 hover:border-[#c5a059] hover:bg-[#c5a059]/15 text-xs font-sans uppercase tracking-[0.24em] text-[#fbf8f3] transition-all cursor-pointer"
                >
                  View All Stores ({filteredBrands.length - visibleCount} more)
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── 02: VIEW MODE = PRODUCTS CATALOG ── */}
        {viewMode === 'products' && (
          <div>
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                {filteredProducts.slice(0, visibleCount).map((product) => {
                  const isJustAdded = addedProductId === product.id
                  return (
                    <div
                      key={product.id}
                      onClick={() => handleProductClick(product)}
                      className="group relative rounded-2xl overflow-hidden cursor-pointer bg-[#100f17] border border-white/10 transition-all duration-500 hover:border-[#c5a059]/60 hover:shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex flex-col justify-between"
                    >
                      {/* Top Image Showcase */}
                      <div className="relative h-60 sm:h-64 w-full overflow-hidden bg-[#161420]">
                        <Image
                          src={product.image || '/aurelia/atelier.jpg'}
                          alt={product.name}
                          fill
                          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = '/aurelia/atelier.jpg'
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#100f17] via-transparent to-black/20" />

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                          {product.badge ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[9px] uppercase tracking-wider font-sans text-[#e6ca85]">
                              {product.badge}
                            </span>
                          ) : <div />}
                          {product.discount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/90 text-[9px] font-sans font-bold text-white shadow-md">
                              {product.discount}% OFF
                            </span>
                          )}
                        </div>

                        {/* Store Tag */}
                        <div className="absolute bottom-3 left-3 text-[10px] font-sans text-[#c5a059] bg-black/70 backdrop-blur-md px-2.5 py-0.5 rounded-md border border-white/5 font-medium">
                          {product.store}
                        </div>

                        {/* Quick Add to Bag Float Button */}
                        <button
                          type="button"
                          onClick={(e) => handleQuickAddToCart(e, product)}
                          className={`absolute bottom-3 right-3 p-2 rounded-full shadow-lg backdrop-blur-md transition-all duration-300 z-10 cursor-pointer ${
                            isJustAdded
                              ? 'bg-emerald-500 text-white scale-110'
                              : 'bg-black/70 border border-white/20 text-[#e6ca85] hover:bg-[#c5a059] hover:text-[#0a0a0c]'
                          }`}
                          title="Add to Bag"
                        >
                          {isJustAdded ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <ShoppingBag className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Card Content Body */}
                      <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-sans text-[#e8e2d8]/60 uppercase tracking-wider mb-1.5">
                            <span>{product.subCategory}</span>
                            <span className="flex items-center gap-1 text-[#e6ca85]">
                              <Star className="h-3 w-3 fill-[#e6ca85]" />
                              {product.rating}
                            </span>
                          </div>

                          <h4 className="font-serif text-base sm:text-lg text-[#fbf8f3] font-light tracking-wide line-clamp-1 mb-1.5 group-hover:text-[#e6ca85] transition-colors">
                            {product.name}
                          </h4>

                          <p className="text-[11px] text-[#e8e2d8]/60 font-sans line-clamp-2 mb-3 leading-relaxed">
                            {product.description}
                          </p>
                        </div>

                        {/* Price & Action */}
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                          <div>
                            <div className="font-serif text-base sm:text-lg text-[#fbf8f3] font-medium">
                              ₹{product.price.toLocaleString('en-IN')}
                            </div>
                            {product.originalPrice > product.price && (
                              <div className="text-[10px] text-[#e8e2d8]/40 line-through">
                                ₹{product.originalPrice.toLocaleString('en-IN')}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-sans uppercase tracking-widest text-[#c5a059] group-hover:translate-x-1 transition-transform">
                            <span>Details</span>
                            <ArrowRight className="h-3 w-3" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-20 text-[#e8e2d8]/50 text-sm font-sans bg-white/[0.01] rounded-3xl border border-white/5 space-y-3">
                <p>No products found matching your current filter.</p>
                <button
                  onClick={resetAllFilters}
                  className="px-5 py-2 rounded-full bg-[#c5a059]/20 border border-[#c5a059]/40 text-xs text-[#e6ca85] uppercase tracking-wider cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {/* Load More Button for Products */}
            {filteredProducts.length > visibleCount && (
              <div className="text-center mt-12 sm:mt-14">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 16)}
                  className="px-8 py-3.5 rounded-full border border-white/20 bg-white/5 hover:border-[#c5a059] hover:bg-[#c5a059]/15 text-xs font-sans uppercase tracking-[0.24em] text-[#fbf8f3] transition-all cursor-pointer"
                >
                  Load More Products ({filteredProducts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Internal Product Detail Modal if opened directly here */}
      <ProductDetailModal
        product={selectedProductInternal}
        onClose={() => setSelectedProductInternal(null)}
        onNavigateToMap={(storeName, floor) => {
          window.location.hash = '#map'
        }}
      />
    </section>
  )
}
