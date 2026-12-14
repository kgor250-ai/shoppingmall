'use client'

import React, { useEffect, useState } from 'react'
import { CheckCircle2, Film, Clock, Ticket } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { allMovies } from '@/data/cinema'
import { VERIFIED_LOCAL_ASSETS } from '@/lib/assets'

const ROWS = [
  { row: 'A', label: 'Insignia Recliner (₹780)', price: 780, seats: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'] },
  { row: 'B', label: 'Royal Club (₹520)', price: 520, seats: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'] },
  { row: 'C', label: 'Royal Club (₹520)', price: 520, seats: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'] },
  { row: 'D', label: 'Premiere (₹320)', price: 320, seats: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'] },
]

export default function CinemaPage() {
  const [selectedMovieId, setSelectedMovieId] = useState(allMovies[0].id)
  const movie = allMovies.find((m) => m.id === selectedMovieId) || allMovies[0]
  const [showDate, setShowDate] = useState(() => new Date().toISOString().split('T')[0])
  const [showTime, setShowTime] = useState(movie.showtimes[0])
  const [bookedSeats, setBookedSeats] = useState<string[]>([])
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [customerName, setCustomerName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [bookingResult, setBookingResult] = useState<any>(null)

  const handleSelectMovie = (id: string) => {
    const nextMovie = allMovies.find((m) => m.id === id) || allMovies[0]
    setSelectedMovieId(id)
    setShowTime(nextMovie.showtimes[0])
    setSelectedSeats([])
    setBookingResult(null)
  }

  useEffect(() => {
    let cancelled = false
    fetch(
      `/api/bookings/cinema?screen=${encodeURIComponent(movie.screen)}&showDate=${encodeURIComponent(showDate)}&showTime=${encodeURIComponent(showTime)}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          setBookedSeats(d.bookedSeats || [])
          setSelectedSeats([])
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [movie.screen, showDate, showTime])

  const toggleSeat = (code: string) => {
    if (bookedSeats.includes(code)) return
    setSelectedSeats((prev) =>
      prev.includes(code)
        ? prev.filter((s) => s !== code)
        : prev.length < 8
        ? [...prev, code]
        : prev
    )
  }

  const totalAmount = selectedSeats.reduce((sum, s) => {
    const r = ROWS.find((row) => row.row === s[0])
    return sum + (r ? r.price : 320)
  }, 0)

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedSeats.length === 0) {
      setError('Select at least one seat.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/bookings/cinema', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          movieId: movie.id,
          showDate,
          showTime,
          seatCodes: selectedSeats,
          customerName,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Booking conflict or error.')
      } else {
        setBookingResult(data.booking)
        setBookedSeats((prev) => [...prev, ...selectedSeats])
        setSelectedSeats([])
      }
    } catch {
      setError('Network error while confirming tickets.')
    }
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-[#070709] text-[#fbf8f3]">
      <AureliaTopNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        {/* Cinema Auditorium Hero */}
        <div className="relative rounded-3xl overflow-hidden border border-white/15 h-60 sm:h-72">
          <img
            src={VERIFIED_LOCAL_ASSETS.cinemaLounge}
            alt="AURELIA CINÉ Auditorium"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#c5a059] mb-1">
              <Film className="h-3.5 w-3.5" />
              <span>AURELIA CINÉ · Level 3 · Suite 3-400</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-[#fbf8f3]">
              Cinema Box Office & Seat Selection
            </h1>
          </div>
        </div>

        {/* Film Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {allMovies.slice(0, 4).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMovie(m.id)}
              className={`text-left rounded-2xl border overflow-hidden transition-all cursor-pointer ${
                selectedMovieId === m.id
                  ? 'border-[#c5a059] bg-[#c5a059]/10'
                  : 'border-white/10 bg-[#0d0c12] hover:border-white/25'
              }`}
            >
              <div className="h-44 w-full overflow-hidden">
                <img src={m.poster} alt={m.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <div className="text-[10px] uppercase tracking-wider text-[#c5a059]">
                  {m.language} · {m.certificate || 'UA'}
                </div>
                <div className="font-serif text-base text-[#fbf8f3] mt-0.5 line-clamp-1">
                  {m.title}
                </div>
                <div className="text-[11px] text-white/55 mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#c5a059]" /> {m.duration}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Seat Selection & Checkout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Seat Map */}
          <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#0d0c12] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl text-[#fbf8f3]">{movie.title}</h2>
                <p className="text-xs text-white/55">{movie.screen}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={showDate}
                  onChange={(e) => setShowDate(e.target.value)}
                  className="rounded-xl bg-white/[0.04] border border-white/15 px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {movie.showtimes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setShowTime(t)}
                  className={`px-3.5 py-1.5 rounded-full text-xs border cursor-pointer ${
                    showTime === t
                      ? 'bg-[#c5a059] text-[#08080a] border-[#c5a059] font-bold'
                      : 'bg-white/[0.03] text-white/75 border-white/15'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Curved Screen Visual */}
            <div className="pt-2 pb-4 text-center">
              <div className="h-2 w-4/5 mx-auto rounded-full bg-gradient-to-r from-transparent via-[#c5a059]/70 to-transparent" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 mt-1 block">
                IMAX Laser Screen This Way
              </span>
            </div>

            {/* Auditorium Seat Rows */}
            <div className="space-y-4 overflow-x-auto pb-2">
              {ROWS.map((rowObj) => (
                <div key={rowObj.row} className="space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-white/45">
                    Row {rowObj.row} · {rowObj.label}
                  </div>
                  <div className="flex items-center gap-2">
                    {rowObj.seats.map((code) => {
                      const isBooked = bookedSeats.includes(code)
                      const isSelected = selectedSeats.includes(code)
                      return (
                        <button
                          key={code}
                          type="button"
                          disabled={isBooked}
                          onClick={() => toggleSeat(code)}
                          className={`w-9 h-9 rounded-lg text-[11px] font-mono border transition-all ${
                            isBooked
                              ? 'bg-white/5 border-white/10 text-white/25 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#c5a059] border-white text-[#08080a] font-bold cursor-pointer'
                              : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200 hover:border-[#c5a059] cursor-pointer'
                          }`}
                        >
                          {code}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#0d0c12] p-6 space-y-5">
            <h3 className="font-serif text-2xl text-[#fbf8f3] flex items-center gap-2">
              <Ticket className="h-5 w-5 text-[#c5a059]" />
              <span>Booking Summary</span>
            </h3>

            <form onSubmit={handleBook} className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-white/55">Film</span>
                  <span className="font-semibold text-white">{movie.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Date & Time</span>
                  <span>
                    {showDate} · {showTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Selected Seats</span>
                  <span className="font-mono text-[#e6ca85]">
                    {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-white/10 text-base font-serif">
                  <span>Total</span>
                  <span className="text-[#f3e5ab]">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <input
                type="text"
                placeholder="Guest Full Name *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/15 px-3.5 py-2.5 text-xs text-white"
                required
              />

              {error && <p className="text-xs text-rose-400">{error}</p>}

              {bookingResult && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Cinema Tickets Issued
                  </div>
                  <div>
                    Pass Code: <strong className="font-mono">{bookingResult.bookingCode}</strong> ·
                    Seats: {bookingResult.seatCodes}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || selectedSeats.length === 0}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-bold uppercase tracking-[0.22em] cursor-pointer disabled:opacity-40"
              >
                {submitting ? 'Reserving Seats...' : 'Confirm Seat Reservation'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
