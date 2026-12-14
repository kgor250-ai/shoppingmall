'use client'

import React, { useEffect, useState } from 'react'
import { CheckCircle2, Clock, MapPin, Users, Utensils } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { allRestaurants } from '@/data/restaurants'

interface TableOption {
  code: string
  label: string
  area: string
  capacity: number
}

export default function DiningPage() {
  const [selectedRestId, setSelectedRestId] = useState(allRestaurants[0].id)
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [timeSlot, setTimeSlot] = useState('20:00')
  const [guestCount, setGuestCount] = useState(2)
  const [tables, setTables] = useState<TableOption[]>([])
  const [bookedCodes, setBookedCodes] = useState<string[]>([])
  const [selectedTable, setSelectedTable] = useState<string>('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState<any>(null)

  const restaurant = allRestaurants.find((r) => r.id === selectedRestId) || allRestaurants[0]

  useEffect(() => {
    let cancelled = false
    fetch(
      `/api/bookings/dining?restaurantId=${encodeURIComponent(selectedRestId)}&date=${encodeURIComponent(date)}&timeSlot=${encodeURIComponent(timeSlot)}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return
        setTables(d.tables || [])
        setBookedCodes(d.bookedTableCodes || [])
        setSelectedTable('')
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [selectedRestId, date, timeSlot])

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTable) {
      setError('Please select an available table from the seating floor plan.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/bookings/dining', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          tableCode: selectedTable,
          date,
          timeSlot,
          guestCount,
          customerName,
          customerPhone,
          specialRequests,
          packagePrice: 0, // Standard table reservations are free by default
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not confirm reservation.')
      } else {
        setConfirmed(data.reservation)
        setBookedCodes((prev) => [...prev, selectedTable])
      }
    } catch {
      setError('Network error while confirming reservation.')
    }
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-[#070709] text-[#fbf8f3]">
      <AureliaTopNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        <div className="pb-6 border-b border-white/10">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#c5a059] mb-2">
            <Utensils className="h-3.5 w-3.5" />
            <span>Culinary Promenade · Complimentary Table Booking</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-light text-[#fbf8f3]">
            Dining & Interactive Table Reservations
          </h1>
          <p className="text-xs sm:text-sm text-white/65 mt-2 max-w-2xl">
            Explore curated menus and select your exact seating table in real time. Standard table reservations are complimentary (₹0).
          </p>
        </div>

        {/* Restaurant Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {allRestaurants.slice(0, 4).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setSelectedRestId(r.id)
                setConfirmed(null)
              }}
              className={`text-left rounded-2xl border overflow-hidden transition-all cursor-pointer ${
                selectedRestId === r.id
                  ? 'border-[#c5a059] bg-[#c5a059]/10'
                  : 'border-white/10 bg-[#0d0c12] hover:border-white/25'
              }`}
            >
              <div className="h-36 w-full overflow-hidden">
                <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <div className="text-[10px] uppercase tracking-widest text-[#c5a059]">
                  {r.cuisine} · {r.price}
                </div>
                <div className="font-serif text-base text-[#fbf8f3] mt-0.5">{r.name}</div>
                <div className="text-[11px] text-white/55 mt-1 truncate">{r.floor}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Selected Restaurant Menu + Interactive Floor Plan */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Menu & Details */}
          <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#0d0c12] p-6 space-y-5">
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="w-full h-52 object-cover rounded-2xl"
            />
            <div>
              <h2 className="font-serif text-2xl text-[#fbf8f3]">{restaurant.name}</h2>
              <p className="text-xs text-[#e6ca85] mt-1">{restaurant.chef}</p>
              <div className="flex flex-wrap gap-3 text-xs text-white/60 mt-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#c5a059]" /> {restaurant.floor}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#c5a059]" /> {restaurant.hours}
                </span>
              </div>
              <p className="text-xs text-white/75 mt-3 leading-relaxed">
                {restaurant.description}
              </p>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-white/10">
              <div className="text-[11px] uppercase tracking-widest text-[#c5a059] font-semibold">
                Signature Dishes
              </div>
              {restaurant.signatureDishes.map((dish) => (
                <div
                  key={dish.name}
                  className="p-3 rounded-xl bg-white/[0.025] border border-white/10 flex justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-serif text-[#fbf8f3]">{dish.name}</div>
                    <div className="text-[11px] text-white/55">{dish.desc}</div>
                  </div>
                  <span className="text-xs font-serif text-[#e6ca85] shrink-0">{dish.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Table Floor Plan & Booking */}
          <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#0d0c12] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-2xl text-[#fbf8f3]">
                Select Your Table
              </h3>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                Standard Reservation: ₹0 (Free)
              </span>
            </div>

            <form onSubmit={handleConfirm} className="space-y-5">
              {/* Date, Time, Guests */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/60 block mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.04] border border-white/15 px-3 py-2 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/60 block mb-1">
                    Time Slot
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full rounded-xl bg-[#141219] border border-white/15 px-3 py-2 text-xs text-white"
                  >
                    {['12:30', '14:00', '19:00', '20:00', '21:15'].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/60 block mb-1">
                    Guests
                  </label>
                  <select
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#141219] border border-white/15 px-3 py-2 text-xs text-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Visual Seating Floor Plan */}
              <div className="p-4 rounded-2xl bg-[#08080b] border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60">
                  <span>Floor Plan Layout</span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Available
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#c5a059]" /> Selected
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-white/20" /> Reserved
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {tables.map((t) => {
                    const isBooked = bookedCodes.includes(t.code)
                    const tooSmall = t.capacity < guestCount
                    const isSelected = selectedTable === t.code
                    const disabled = isBooked || tooSmall
                    return (
                      <button
                        key={t.code}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedTable(t.code)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isBooked
                            ? 'bg-white/[0.02] border-white/5 text-white/30 cursor-not-allowed'
                            : tooSmall
                            ? 'bg-white/[0.02] border-white/5 text-white/35 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#c5a059]/20 border-[#c5a059] text-white cursor-pointer'
                            : 'bg-emerald-500/5 border-emerald-500/30 text-white hover:border-[#c5a059] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{t.code}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-white/60">
                            <Users className="h-3 w-3" /> {t.capacity}
                          </span>
                        </div>
                        <div className="text-[11px] text-white/75 mt-1">{t.label}</div>
                        <div className="text-[10px] text-[#c5a059]">{t.area}</div>
                        {isBooked && (
                          <div className="text-[9px] text-rose-400 mt-1 uppercase">Booked</div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Guest Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Guest Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="rounded-xl bg-white/[0.04] border border-white/15 px-3.5 py-2.5 text-xs text-white"
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number (Optional)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="rounded-xl bg-white/[0.04] border border-white/15 px-3.5 py-2.5 text-xs text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Dietary or seating requests (Optional)"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/15 px-3.5 py-2.5 text-xs text-white"
              />

              {error && <p className="text-xs text-rose-400">{error}</p>}

              {confirmed && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Table Reservation Confirmed
                  </div>
                  <div>
                    Code: <strong className="font-mono">{confirmed.bookingCode}</strong> · Table{' '}
                    {confirmed.tableCode} ({confirmed.seatingArea}) · {confirmed.date} at{' '}
                    {confirmed.timeSlot} · Fee: ₹0
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-[0.22em] cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Free Table Reservation'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
