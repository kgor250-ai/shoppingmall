'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AureliaMonogram } from './AureliaMonogram'
import {
  Search,
  MapPin,
  Sparkles,
  Shield,
  Compass,
  ShoppingBag,
  LogIn,
  LogOut,
  Crown,
  Store,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'

interface AureliaHeaderProps {
  onOpenConcierge: () => void
  onOpenProfile: () => void
  onOpenSearch: () => void
  currentSection?: string
}

interface AuthSessionSummary {
  userId?: string
  name: string
  role: 'ADMIN' | 'STORE_OWNER' | 'CUSTOMER'
  dashboardUrl: string
  store?: { name: string } | null
}

const sectionTitles: Record<string, { label: string; parent?: string }> = {
  hero: { label: 'Grand Atrium' },
  personalized: { label: 'Discover', parent: 'Home' },
  stores: { label: 'Stores', parent: 'Home' },
  products: { label: 'Products', parent: 'Home' },
  categories: { label: 'Categories', parent: 'Home' },
  dining: { label: 'Dining', parent: 'Home' },
  experiences: { label: 'Experiences', parent: 'Home' },
  offers: { label: 'Offers', parent: 'Home' },
  map: { label: 'Mall Map', parent: 'Home' },
  parking: { label: 'Smart Parking', parent: 'Home' },
  vip: { label: 'VIP Inner Circle', parent: 'Home' },
}

const sectionLocations: Record<string, string> = {
  hero: 'Level 1 · Grand Atrium',
  personalized: 'Level 1 · Concierge Grand Lobby',
  stores: 'Level 1 & 2 · The Collection',
  products: 'Level 1 & 2 · Curated Merchandising',
  categories: 'All Levels · Department Directory',
  dining: 'Level 3 · Promenade Dining',
  experiences: 'Level 4 · Entertainment & IMAX',
  offers: 'VIP Lounge · Exclusive Privileges',
  map: 'All Levels · 2.5D Interactive Map',
  parking: 'Basement · Smart Valet & Bays',
  vip: 'Private Suites · Inner Circle',
}

export function AureliaHeader({
  onOpenConcierge,
  onOpenProfile,
  onOpenSearch,
  currentSection: propSection,
}: AureliaHeaderProps) {
  const { totalCount, setIsCartOpen } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [internalSection, setInternalSection] = useState('hero')
  const [currentUser, setCurrentUser] = useState<AuthSessionSummary | null>(null)

  const activeSection = propSection || internalSection

  useEffect(() => {
    let cancelled = false
    fetch('/api/account')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.authenticated || !data.user) return
        const role = (data.user.role || 'CUSTOMER') as AuthSessionSummary['role']
        setCurrentUser({
          userId: data.user.id,
          name: data.user.name || data.user.email,
          role,
          dashboardUrl: role === 'ADMIN' ? '/admin' : role === 'STORE_OWNER' ? '/store' : '/account',
        })
      })
      .catch(() => { })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let raf: number | null = null
    if (typeof window !== 'undefined' && window.location.hash) {
      const hashId = window.location.hash.replace('#', '')
      if (hashId) raf = requestAnimationFrame(() => setInternalSection(hashId))
    }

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
      const scrollY = window.scrollY
      setScrolled(scrollY > 40)

      const scrollPosition = scrollY + 160
      let current = 'hero'

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId)
        if (el) {
          const top = el.offsetTop
          const height = el.offsetHeight
          if (scrollPosition >= top && scrollPosition < top + height) {
            current = sectionId
            break
          }
        }
      }

      setInternalSection(current)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => {
      if (raf !== null) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const navLinks = [
    { id: 'hero', label: 'Home', href: '#hero' },
    { id: 'explore', label: '2.5D Mall', href: '/explore', isMap: true },
    { id: 'fashion-studio', label: 'Fashion Studio', href: '/fashion-studio' },
    { id: 'dining', label: 'Dining', href: '/dining' },
    { id: 'cinema', label: 'Cinema', href: '/cinema' },
    { id: 'gaming', label: 'Gaming', href: '/gaming' },
    { id: 'parking', label: 'Parking', href: '/parking' },
  ]

  const activeLocation = sectionLocations[activeSection] || 'Level 1 · Grand Atrium'

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-700 ${scrolled
          ? 'bg-[#08080a]/90 backdrop-blur-xl border-b border-[#c5a059]/20 shadow-2xl py-3.5'
          : 'bg-gradient-to-b from-[#08080a]/95 via-[#08080a]/50 to-transparent py-5'
        }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        {/* Left: Brand Monogram & Logo */}
        <Link
          href="#hero"
          onClick={() => setInternalSection('hero')}
          className="flex items-center group"
          aria-label="Aurelia Luxury Mall Home"
        >
          <AureliaMonogram className="h-8 w-8" withText={true} />
        </Link>

          {/* Center: Luxury Editorial Navigation with Dedicated Bookmarkable Routes */}
          <nav
            aria-label="Main shopping mall navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-[11px] xl:text-[12px] uppercase font-sans tracking-[0.18em] xl:tracking-[0.22em] font-medium"
          >
            {navLinks.map((link) => {
              const isActive =
                activeSection === link.id ||
                (link.id === 'hero' && (!activeSection || activeSection === 'hero'))
              const cls = `relative py-1 transition-all duration-300 flex items-center gap-1.5 ${isActive
                  ? 'text-[#c5a059] font-semibold drop-shadow-[0_0_8px_rgba(197,160,89,0.4)]'
                  : 'text-[#e8e2d8]/75 hover:text-[#c5a059]'
                }`
              const inner = (
                <>
                  {link.isMap && (
                    <Compass
                      className={`h-3.5 w-3.5 transition-colors ${isActive ? 'text-[#c5a059]' : 'text-[#c5a059]/70 group-hover:text-[#c5a059]'
                        }`}
                    />
                  )}
                  <span>{link.label}</span>
                  <span
                    className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 ${isActive
                        ? 'w-full bg-gradient-to-r from-[#c5a059] to-[#e6ca85] shadow-[0_0_6px_rgba(197,160,89,0.8)]'
                        : 'w-0 bg-[#c5a059] group-hover:w-full'
                      }`}
                  />
                </>
              )

              return link.href.startsWith('/') ? (
                <Link key={link.id} href={link.href} className={cls}>
                  {inner}
                </Link>
              ) : (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setInternalSection(link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cls}
                >
                  {inner}
                </a>
              )
            })}
          </nav>

          {/* Right: Actions, Auth & Concierge Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3 md:gap-4">
            <button
              onClick={onOpenSearch}
              className="p-2 text-[#e8e2d8]/80 hover:text-[#c5a059] hover:bg-white/5 rounded-full transition-all duration-300 cursor-pointer"
              aria-label="Search Collection"
              title="Search Luxury Brands & Experiences"
            >
              <Search className="h-4 w-4 stroke-[1.5]" />
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#e8e2d8]/80 hover:text-[#c5a059] hover:bg-white/5 rounded-full transition-all duration-300 cursor-pointer"
              aria-label={`View Shopping Bag (${totalCount} items)`}
              title="Luxury Shopping Bag"
            >
              <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[9px] font-sans font-bold text-[#0a0a0c] flex items-center justify-center shadow-[0_0_8px_rgba(197,160,89,0.8)] animate-pulse">
                  {totalCount}
                </span>
              )}
            </button>

            <a
              href="#map"
              onClick={() => setInternalSection('map')}
              className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#c5a059]/30 bg-white/5 text-[11px] font-sans tracking-wider text-[#e8e2d8]/85 hover:border-[#c5a059]/60 hover:text-[#c5a059] transition-all duration-300"
              title="Current location · Click to view on Mall Map"
            >
              <MapPin className="h-3 w-3 text-[#c5a059] animate-pulse flex-shrink-0" />
              <span className="text-[#c5a059] font-medium">
                {sectionTitles[activeSection]?.parent
                  ? `${sectionTitles[activeSection].parent} → ${sectionTitles[activeSection].label}`
                  : 'Home'}
              </span>
              <span className="text-white/30">·</span>
              <span className="text-[#e8e2d8]/65">{activeLocation.split(' · ')[0]}</span>
            </a>

            <button
              onClick={onOpenConcierge}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#c5a059]/20 via-[#e6ca85]/15 to-[#c5a059]/20 border border-[#c5a059]/40 hover:border-[#c5a059] text-[11px] font-sans uppercase tracking-[0.2em] text-[#fbf8f3] font-semibold shadow-lg hover:shadow-[#c5a059]/20 transition-all duration-500 group cursor-pointer"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e6ca85] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c5a059]" />
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[#e6ca85] group-hover:rotate-12 transition-transform duration-300" />
              <span className="hidden sm:inline">Concierge AURA</span>
            </button>

            {!currentUser ? (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-gradient-to-r from-[#fae8c8] via-[#d4af37] to-[#9b7324] text-stone-950 font-bold text-xs tracking-wider uppercase hover:brightness-110 active:scale-95 transition-all shadow-md shadow-[#d4af37]/25 cursor-pointer"
                title="Sign in to Member, Store Owner, or Admin Portal"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {currentUser.role === 'CUSTOMER' ? (
                  <button
                    onClick={onOpenProfile}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#fae8c8] hover:bg-[#d4af37]/30 transition-all text-xs font-semibold shadow-sm cursor-pointer"
                    title="Open Account Ledger"
                  >
                    <Crown className="h-3.5 w-3.5 text-[#d4af37]" />
                    <span className="hidden sm:inline">{currentUser.name}</span>
                  </button>
                ) : (
                  <Link
                    href={currentUser.dashboardUrl}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80 hover:text-white transition-all text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    {currentUser.role === 'ADMIN' ? (
                      <Shield className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Store className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                    <span className="hidden sm:inline">
                      {currentUser.role === 'ADMIN' ? 'Admin' : 'Store POS'}
                    </span>
                  </Link>
                )}

                <a
                  href="/api/auth/logout"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-rose-950/40 border border-rose-500/30 text-rose-300 hover:bg-rose-900/60 hover:text-white transition-all text-xs cursor-pointer shadow-sm"
                  title="Log out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden md:inline text-[11px] font-medium">Logout</span>
                </a>
              </div>
            )}

            <Link
              href="/account"
              className="p-1.5 text-white/40 hover:text-[#c5a059] transition-colors rounded-full"
              title="Account & Receipts"
            >
              <Shield className="h-3.5 w-3.5" />
            </Link>
          </div>
      </div>
    </header>
  )
}
