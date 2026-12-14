'use client'

import React, { useState } from 'react'
import { AureliaHeader } from '@/components/aurelia/AureliaHeader'
import { HeroAndPersonalized } from '@/components/aurelia/HeroAndPersonalized'
import { StoreDiscovery, BrandData, luxuryBrandsList } from '@/components/aurelia/StoreDiscovery'
import { StoreDetailModal } from '@/components/aurelia/StoreDetailModal'
import { InteractiveMallMap } from '@/components/aurelia/InteractiveMallMap'
import { DiningExperience, RestaurantData, luxuryRestaurants } from '@/components/aurelia/DiningExperience'
import { DiningReservationModal } from '@/components/aurelia/DiningReservationModal'
import { ExclusiveOffers } from '@/components/aurelia/ExclusiveOffers'
import { ExperiencesSection } from '@/components/aurelia/ExperiencesSection'
import { SmartParking } from '@/components/aurelia/SmartParking'
import { VipMembership } from '@/components/aurelia/VipMembership'
import { DigitalWalletModal } from '@/components/aurelia/DigitalWalletModal'
import { UserProfileDrawer } from '@/components/aurelia/UserProfileDrawer'
import { AuraConciergeModal } from '@/components/aurelia/AuraConciergeModal'
import { AureliaSearchModal } from '@/components/aurelia/AureliaSearchModal'
import { AureliaFooter } from '@/components/aurelia/AureliaFooter'
import { ProductDetailModal } from '@/components/aurelia/ProductDetailModal'
import { ScrollReveal } from '@/components/aurelia/ScrollReveal'
import { CartCheckoutModal } from '@/components/aurelia/CartCheckoutModal'
import { GrandArrivalExperience } from '@/components/aurelia/GrandArrivalExperience'
import { FashionStorytellingSection } from '@/components/aurelia/FashionStorytellingSection'
import { FICTIONAL_MAISONS } from '@/data/aureliaEcosystem'
import { useCart } from '@/context/CartContext'
import Link from 'next/link'
import { Product } from '@/data/types'
import {
  Sparkles,
  Home,
  Compass,
  User,
  ShoppingBag,
  Package,
} from 'lucide-react'

export default function AureliaHomePage() {
  return <AureliaHomePageContent />
}

function AureliaHomePageContent() {
  const { totalCount, setIsCartOpen } = useCart()

  // Modal & Drawer State Management
  const [selectedStore, setSelectedStore] = useState<BrandData | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantData | null>(null)
  const [conciergeOpen, setConciergeOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [walletOpen, setWalletOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')

  React.useEffect(() => {
    const handleHash = () => {
      if (typeof window !== 'undefined' && window.location.hash) {
        const hash = window.location.hash.replace('#', '')
        if (hash) setActiveSection(hash)
      }
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)

    const sections = [
      'hero',
      'personalized',
      'stores',
      'products',
      'categories',
      'map',
      'dining',
      'offers',
      'experiences',
      'parking',
      'vip',
    ]

    const handleScroll = () => {
      const scrollPos = window.scrollY + 160
      for (const id of sections) {
        const el = document.getElementById(id)
        if (el) {
          const top = el.offsetTop
          const h = el.offsetHeight
          if (scrollPos >= top && scrollPos < top + h) {
            setActiveSection(id)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('hashchange', handleHash)
    }
  }, [])

  // Quick navigation handlers
  const handleSelectStoreById = (storeId: string) => {
    const found = luxuryBrandsList.find((b) => b.id === storeId)
    if (found) {
      setSelectedStore(found)
    }
  }

  const handleNavigateToMap = () => {
    window.location.hash = '#map'
    setActiveSection('map')
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3] font-sans selection:bg-[#c5a059] selection:text-[#0a0a0c] relative pb-20 lg:pb-0 overflow-x-hidden">
      {/* ── 02: SMART FLOATING HEADER ── */}
      <AureliaHeader
        currentSection={activeSection}
        onOpenConcierge={() => setConciergeOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* ── 01: CINEMATIC ARCHITECTURAL GRAND ARRIVAL ── */}
      <div id="hero">
        <GrandArrivalExperience />
      </div>

      {/* ── 03: AUTHENTICATED MEMBER & CURATED DIRECTORY PORTAL ── */}
      <HeroAndPersonalized
        onSelectStore={handleSelectStoreById}
        onOpenConcierge={() => setConciergeOpen(true)}
        onOpenDining={() => setSelectedRestaurant(luxuryRestaurants[0])}
        onOpenWallet={() => setWalletOpen(true)}
      />

      {/* ── 03B: EDITORIAL FASHION STORYTELLING SEQUENCE ── */}
      <FashionStorytellingSection />

      {/* ── 03C: FICTIONAL MAISON ECOSYSTEM & FLOOR ROUTES ── */}
      <section className="border-y border-white/10 bg-[#0b0b0f] py-16 px-6 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#c5a059]">
                Dedicated Bookmarkable Routes
              </p>
              <h2 className="mt-1 font-serif text-3xl text-white">
                Explore Signature Maisons
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {['3', '2', '1', 'G', 'P1', 'P2'].map((fl) => (
                <Link
                  key={fl}
                  href={`/mall/floor/${fl}`}
                  className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 uppercase tracking-[0.18em] text-[#d9d2c7] hover:border-[#c5a059] hover:text-[#e2c285]"
                >
                  {fl === 'G' ? 'Ground' : fl.startsWith('P') ? fl : `Level ${fl}`}
                </Link>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FICTIONAL_MAISONS.slice(0, 8).map((maison) => (
              <Link
                key={maison.slug}
                href={`/stores/${maison.slug}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111116] p-4 transition hover:border-[#c5a059]/60"
              >
                <div className="relative h-36 overflow-hidden rounded-xl">
                  <img
                    src={maison.exteriorImage}
                    alt={maison.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#c5a059]">
                  {maison.category} · {maison.suiteNumber}
                </p>
                <h3 className="mt-1 font-serif text-lg text-white">{maison.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#a8a095]">{maison.tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 04: STORE DISCOVERY (THE COLLECTION) ── */}
      <ScrollReveal>
        <StoreDiscovery
          onSelectStore={(store) => setSelectedStore(store)}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
        />
      </ScrollReveal>

      {/* ── 07: INTERACTIVE 3D MALL MAP ── */}
      <ScrollReveal>
        <InteractiveMallMap onSelectStoreDetails={(store: any) => setSelectedStore(store)} />
      </ScrollReveal>

      {/* ── 08: LUXURY DINING EXPERIENCE ── */}
      <ScrollReveal>
        <DiningExperience
          onReserveTable={(restaurant) => setSelectedRestaurant(restaurant)}
        />
      </ScrollReveal>

      {/* ── 09: EXCLUSIVE OFFERS & CAMPAIGNS ── */}
      <ScrollReveal>
        <ExclusiveOffers />
      </ScrollReveal>

      {/* ── 10: EXPERIENCES (MORE THAN SHOPPING) ── */}
      <ScrollReveal>
        <ExperiencesSection />
      </ScrollReveal>

      {/* ── 11: SMART PARKING NAVIGATOR ── */}
      <ScrollReveal>
        <SmartParking />
      </ScrollReveal>

      {/* ── 12: VIP MEMBERSHIP (INNER CIRCLE) ── */}
      <ScrollReveal>
        <VipMembership onOpenWallet={() => setWalletOpen(true)} />
      </ScrollReveal>

      {/* ── FOOTER ── */}
      <AureliaFooter />

      {/* ── MODALS & DRAWERS ── */}
      {/* Store Detail Modal */}
      <StoreDetailModal
        store={selectedStore}
        onClose={() => setSelectedStore(null)}
        onNavigateToMap={handleNavigateToMap}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onNavigateToMap={handleNavigateToMap}
        onSelectStoreByName={(storeName) => {
          const found = luxuryBrandsList.find((b) => b.name.toLowerCase() === storeName.toLowerCase())
          if (found) setSelectedStore(found)
        }}
      />

      {/* Cart & VIP Checkout Drawer */}
      <CartCheckoutModal />

      {/* AI Concierge AURA */}
      <AuraConciergeModal
        isOpen={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        onNavigateMap={(target) => {
          window.location.hash = target
        }}
      />

      {/* Dining Reservation Modal */}
      <DiningReservationModal
        restaurant={selectedRestaurant}
        onClose={() => setSelectedRestaurant(null)}
      />

      {/* Digital Wallet Modal */}
      <DigitalWalletModal
        isOpen={walletOpen}
        onClose={() => setWalletOpen(false)}
      />

      {/* User Profile Drawer */}
      <UserProfileDrawer
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        onOpenWallet={() => setWalletOpen(true)}
        onOpenConcierge={() => setConciergeOpen(true)}
      />

      {/* Search Modal */}
      <AureliaSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectStore={(store) => setSelectedStore(store)}
        onSelectProduct={(prod) => setSelectedProduct(prod)}
      />

      {/* ── FLOATING AI CONCIERGE BUTTON (AURA) ── */}
      <div className="fixed bottom-20 lg:bottom-6 right-6 z-40">
        <button
          onClick={() => setConciergeOpen(true)}
          className="group relative flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-gradient-to-tr from-[#9a7837] via-[#c5a059] to-[#f3e7cf] shadow-[0_0_30px_rgba(197,160,89,0.5)] hover:shadow-[0_0_40px_rgba(197,160,89,0.8)] hover:scale-105 transition-all duration-500 cursor-pointer"
          aria-label="Open AURA AI Concierge"
          title="Consult Luxury Concierge AURA"
        >
          {/* Outer Pulsing Particle Ring */}
          <span className="absolute -inset-1 rounded-full bg-[#c5a059]/30 blur-sm animate-pulse" />
          
          <div className="h-[92%] w-[92%] rounded-full bg-[#0a0a0c] flex items-center justify-center relative z-10">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-[#e6ca85] group-hover:rotate-45 transition-transform duration-500" />
          </div>

          {/* Tooltip on hover */}
          <span className="hidden md:block absolute right-16 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-[#c5a059]/30 text-[10px] font-sans tracking-widest text-[#fbf8f3] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Ask AURA
          </span>
        </button>
      </div>

      {/* ── 16: MOBILE BOTTOM LUXURY DOCK (FULLY RESPONSIVE) ── */}
      {(() => {
        const isHome = activeSection === 'hero' || activeSection === 'personalized' || !activeSection
        const isStores = activeSection === 'stores'
        const isProducts = activeSection === 'products'
        const isMap = activeSection === 'map'

        return (
          <nav
            aria-label="Mobile quick navigation dock"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#08080a]/95 backdrop-blur-2xl border-t border-[#c5a059]/25 px-2 sm:px-4 py-2 flex items-center justify-around text-[9px] font-sans tracking-widest shadow-2xl pb-safe"
          >
            <a
              href="#hero"
              onClick={() => setActiveSection('hero')}
              aria-current={isHome ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 transition-all py-1 px-1.5 ${
                isHome ? 'text-[#c5a059] font-bold drop-shadow-[0_0_6px_rgba(197,160,89,0.5)]' : 'text-[#e8e2d8]/70 hover:text-[#c5a059]'
              }`}
            >
              <Home className={`h-4 w-4 ${isHome ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
              <span>HOME</span>
            </a>

            <a
              href="#stores"
              onClick={() => setActiveSection('stores')}
              aria-current={isStores ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 transition-all py-1 px-1.5 ${
                isStores ? 'text-[#c5a059] font-bold drop-shadow-[0_0_6px_rgba(197,160,89,0.5)]' : 'text-[#e8e2d8]/70 hover:text-[#c5a059]'
              }`}
            >
              <ShoppingBag className={`h-4 w-4 ${isStores ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
              <span>STORES</span>
            </a>

            <a
              href="#products"
              onClick={() => setActiveSection('products')}
              aria-current={isProducts ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 transition-all py-1 px-1.5 ${
                isProducts ? 'text-[#c5a059] font-bold drop-shadow-[0_0_6px_rgba(197,160,89,0.5)]' : 'text-[#e8e2d8]/70 hover:text-[#c5a059]'
              }`}
            >
              <Package className={`h-4 w-4 ${isProducts ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
              <span>ITEMS</span>
            </a>

            {/* Mobile Bag / Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Shopping Bag"
              className="relative flex flex-col items-center gap-0.5 transition-all py-1 px-1.5 text-[#e8e2d8]/70 hover:text-[#c5a059] cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-2 h-3.5 min-w-[14px] px-0.5 rounded-full bg-[#c5a059] text-[8px] font-sans font-bold text-[#0a0a0c] flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </div>
              <span>CART</span>
            </button>

            <a
              href="#map"
              onClick={() => setActiveSection('map')}
              aria-current={isMap ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 transition-all py-1 px-1.5 ${
                isMap ? 'text-[#c5a059] font-bold drop-shadow-[0_0_6px_rgba(197,160,89,0.5)]' : 'text-[#e8e2d8]/70 hover:text-[#c5a059]'
              }`}
            >
              <Compass className={`h-4 w-4 ${isMap ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
              <span>MAP</span>
            </a>

            <button
              onClick={() => setProfileOpen(true)}
              aria-label="Open VIP Profile"
              className={`flex flex-col items-center gap-0.5 transition-all py-1 px-1.5 cursor-pointer ${
                profileOpen ? 'text-[#c5a059] font-bold' : 'text-[#e8e2d8]/70 hover:text-[#c5a059]'
              }`}
            >
              <User className={`h-4 w-4 ${profileOpen ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
              <span>VIP</span>
            </button>
          </nav>
        )
      })()}
    </div>
  )
}
