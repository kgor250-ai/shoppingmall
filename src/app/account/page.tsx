'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { User, Package, Utensils, Film, Gamepad2, CarFront, Sparkles, LogIn } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'

interface AccountPayload {
  authenticated: boolean
  user: { id: string; name: string; email: string; role: string } | null
  orders: Array<{ id: string; orderNumber: string; total: number; paymentStatus: string; createdAt: string }>
  tableReservations: Array<{ id: string; reservationCode: string; restaurantName: string; date: string; timeSlot: string; tableCode: string; status: string }>
  cinemaBookings: Array<{ id: string; bookingCode: string; movieTitle: string; showDate: string; showTime: string; totalAmount: number }>
  gamingReservations: Array<{ id: string; bookingCode: string; activityName: string; date: string; timeSlot: string; totalAmount: number }>
  parkingReservations: Array<{ id: string; bookingCode: string; serviceType: string; floorCode: string; spaceCode: string; vehicleNumberMasked: string | null; startDate: string }>
  savedOutfits: Array<{ id: string; title: string; modelId: string; totalPrice: number }>
  wishlist: Array<{ id: string; productId: string }>
}

export default function AccountPage() {
  const [data, setData] = useState<AccountPayload | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/account')
      .then((r) => r.json())
      .then((d) => {
        setData(d)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3]">
      <AureliaTopNav />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="border-b border-white/10 pb-6">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#c5a059]">
            Authenticated Member Ledger
          </p>
          <h1 className="mt-2 font-serif text-4xl text-white">Your Aurelia Account</h1>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-36 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
            ))}
          </div>
        ) : !data?.authenticated || !data.user ? (
          <div className="mt-12 rounded-3xl border border-white/10 bg-[#101014] p-10 text-center">
            <User className="mx-auto h-10 w-10 text-[#c5a059]" />
            <h2 className="mt-4 font-serif text-2xl text-white">Sign in to view your live profile</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#a8a095]">
              Aurelia displays only authenticated user orders, dining reservations, cinema tickets, saved Fashion Studio outfits, and masked parking passes.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#c5a059] px-7 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black"
            >
              <LogIn className="h-4 w-4" /> Sign In to Portal
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#c5a059]/30 bg-[#14120e] p-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#c5a059]">
                  {data.user.role} Account
                </p>
                <h2 className="mt-1 font-serif text-2xl text-white">{data.user.name}</h2>
                <p className="text-xs text-[#b8b0a4]">{data.user.email}</p>
              </div>
              <div className="flex flex-wrap gap-3 text-xs">
                <span className="rounded-full border border-white/15 bg-black/40 px-4 py-2">
                  Orders: {data.orders.length}
                </span>
                <span className="rounded-full border border-white/15 bg-black/40 px-4 py-2">
                  Saved Looks: {data.savedOutfits.length}
                </span>
                <span className="rounded-full border border-white/15 bg-black/40 px-4 py-2">
                  Wishlist: {data.wishlist.length}
                </span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h3 className="flex items-center gap-2 font-serif text-xl text-white">
                  <Package className="h-4 w-4 text-[#c5a059]" /> Orders &amp; Receipts
                </h3>
                {data.orders.length === 0 ? (
                  <p className="mt-3 text-xs text-[#a8a095]">No orders placed yet.</p>
                ) : (
                  <ul className="mt-4 space-y-3 text-xs">
                    {data.orders.map((o) => (
                      <li key={o.id} className="flex justify-between rounded-xl border border-white/10 bg-black/40 p-3">
                        <span className="font-mono text-white">{o.orderNumber}</span>
                        <span className="text-[#e2c285]">₹{o.total.toLocaleString('en-IN')} · {o.paymentStatus}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h3 className="flex items-center gap-2 font-serif text-xl text-white">
                  <Sparkles className="h-4 w-4 text-[#c5a059]" /> Saved Fashion Studio Looks
                </h3>
                {data.savedOutfits.length === 0 ? (
                  <p className="mt-3 text-xs text-[#a8a095]">No saved studio looks yet.</p>
                ) : (
                  <ul className="mt-4 space-y-3 text-xs">
                    {data.savedOutfits.map((fit) => (
                      <li key={fit.id} className="flex justify-between rounded-xl border border-white/10 bg-black/40 p-3">
                        <span className="text-white">{fit.title}</span>
                        <span className="text-[#e2c285]">₹{fit.totalPrice.toLocaleString('en-IN')}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h3 className="flex items-center gap-2 font-serif text-xl text-white">
                  <Utensils className="h-4 w-4 text-[#c5a059]" /> Dining &amp; Cinema
                </h3>
                <div className="mt-4 space-y-2.5 text-xs">
                  {data.tableReservations.map((t) => (
                    <div key={t.id} className="flex justify-between rounded-xl border border-white/10 bg-black/40 p-3">
                      <span>{t.restaurantName} · Table {t.tableCode}</span>
                      <span className="text-[#e2c285]">{t.date} {t.timeSlot}</span>
                    </div>
                  ))}
                  {data.cinemaBookings.map((c) => (
                    <div key={c.id} className="flex justify-between rounded-xl border border-white/10 bg-black/40 p-3">
                      <span className="inline-flex items-center gap-1.5"><Film className="h-3.5 w-3.5 text-[#c5a059]" /> {c.movieTitle}</span>
                      <span className="text-[#e2c285]">{c.bookingCode} · ₹{c.totalAmount}</span>
                    </div>
                  ))}
                  {data.tableReservations.length === 0 && data.cinemaBookings.length === 0 && (
                    <p className="text-[#a8a095]">No dining or cinema bookings yet.</p>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h3 className="flex items-center gap-2 font-serif text-xl text-white">
                  <CarFront className="h-4 w-4 text-[#c5a059]" /> Gaming &amp; Basement Services
                </h3>
                <div className="mt-4 space-y-2.5 text-xs">
                  {data.gamingReservations.map((g) => (
                    <div key={g.id} className="flex justify-between rounded-xl border border-white/10 bg-black/40 p-3">
                      <span className="inline-flex items-center gap-1.5"><Gamepad2 className="h-3.5 w-3.5 text-[#c5a059]" /> {g.activityName}</span>
                      <span className="text-[#e2c285]">{g.bookingCode}</span>
                    </div>
                  ))}
                  {data.parkingReservations.map((p) => (
                    <div key={p.id} className="flex justify-between rounded-xl border border-white/10 bg-black/40 p-3">
                      <span>{p.serviceType} · {p.spaceCode} {p.vehicleNumberMasked ? `(${p.vehicleNumberMasked})` : ''}</span>
                      <span className="text-[#e2c285]">{p.startDate}</span>
                    </div>
                  ))}
                  {data.gamingReservations.length === 0 && data.parkingReservations.length === 0 && (
                    <p className="text-[#a8a095]">No gaming or parking passes yet.</p>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

