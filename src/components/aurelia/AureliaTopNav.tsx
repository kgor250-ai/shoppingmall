'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingBag, User, Compass, Menu, X } from 'lucide-react'
import { AureliaMonogram } from './AureliaMonogram'
import { useCart } from '@/context/CartContext'

const NAV_ITEMS = [
  { href: '/explore', label: 'Mall Explorer' },
  { href: '/fashion-studio', label: 'Fashion Studio' },
  { href: '/dining', label: 'Dining' },
  { href: '/cinema', label: 'Cinema' },
  { href: '/gaming', label: 'Gaming' },
  { href: '/parking', label: 'Valet & Vault' },
]

export function AureliaTopNav() {
  const pathname = usePathname()
  const { totalCount } = useCart()
  const [userName, setUserName] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch('/api/account')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.authenticated && d.user?.name) {
          setUserName(d.user.name)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 bg-[#08080a]/90 backdrop-blur-2xl border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <AureliaMonogram className="h-8 w-8 text-[#c5a059]" />
          <div>
            <span className="font-serif text-lg tracking-[0.26em] text-[#fbf8f3] uppercase block leading-none">
              Aurelia
            </span>
            <span className="text-[9px] tracking-[0.24em] text-[#c5a059] uppercase">
              Luxury Destination
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-sans uppercase tracking-[0.18em] transition-colors ${
                  active ? 'text-[#c5a059] font-semibold' : 'text-[#e8e2d8]/75 hover:text-[#fbf8f3]'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/explore"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 hover:border-[#c5a059]/60 text-[11px] uppercase tracking-wider text-[#e8e2d8]"
          >
            <Compass className="h-3.5 w-3.5 text-[#c5a059]" />
            <span>Map</span>
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Bag"
            className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 hover:border-[#c5a059]/60 text-[11px] uppercase tracking-wider text-[#e8e2d8]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#c5a059]" />
            <span className="hidden sm:inline">Bag</span>
            {totalCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#c5a059] text-[#08080a] text-[10px] font-bold">
                {totalCount}
              </span>
            )}
          </Link>

          <Link
            href={userName ? '/account' : '/login'}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 hover:bg-[#c5a059] hover:text-[#08080a] text-[11px] uppercase tracking-wider text-[#e6ca85] transition-colors"
          >
            <User className="h-3.5 w-3.5" />
            <span className="max-w-[90px] truncate">{userName || 'Sign In'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-lg border border-white/10 text-white/80"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0b0a0f] px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-xs uppercase tracking-[0.2em] text-[#e8e2d8]/85 hover:text-[#c5a059]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}

