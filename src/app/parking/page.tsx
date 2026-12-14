'use client'

import React, { useEffect, useState } from 'react'
import { CarFront, KeyRound, Luggage, CheckCircle2, ShieldCheck } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { VERIFIED_LOCAL_ASSETS } from '@/lib/assets'

type ServiceType = 'PARKING' | 'VALET' | 'LUGGAGE'

export default function ParkingPage() {
  const [serviceType, setServiceType] = useState<ServiceType>('PARKING')
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0])
  const [spaces, setSpaces] = useState<string[]>([])
  const [occupiedSpaces, setOccupiedSpaces] = useState<string[]>([])
  const [hourlyRate, setHourlyRate] = useState(120)
  const [floorCode, setFloorCode] = useState('P1')
  const [selectedSpace, setSelectedSpace] = useState('')
  const [durationHours, setDurationHours] = useState(3)
  const [customerName, setCustomerName] = useState('')
  const [vehicleType, setVehicleType] = useState('Luxury Sedan / EV')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [luggageSize, setLuggageSize] = useState('Cabin + Check-in')
  const [luggageCount, setLuggageCount] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState<{
    bookingCode: string
    serviceType: string
    floorCode: string
    spaceCode: string
    vehicleNumberMasked: string | null
    durationHours: number
    totalAmount: number
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ serviceType, startDate })
    fetch(`/api/bookings/parking?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return
        setFloorCode(d.floorCode || 'P1')
        setSpaces(Array.isArray(d.spaces) ? d.spaces : [])
        setOccupiedSpaces(Array.isArray(d.occupiedSpaces) ? d.occupiedSpaces : [])
        setHourlyRate(Number(d.hourlyRate || 120))
        const firstAvailable = (d.spaces || []).find(
          (s: string) => !(d.occupiedSpaces || []).includes(s)
        )
        setSelectedSpace(firstAvailable || '')
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [serviceType, startDate])

  const totalCharge =
    serviceType === 'LUGGAGE'
      ? hourlyRate * durationHours * Math.max(1, luggageCount)
      : hourlyRate * durationHours

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings/parking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceType,
          spaceCode: selectedSpace,
          startDate,
          durationHours,
          customerName,
          vehicleType: serviceType !== 'LUGGAGE' ? vehicleType : undefined,
          vehicleNumber: serviceType !== 'LUGGAGE' ? vehicleNumber : undefined,
          luggageSize: serviceType === 'LUGGAGE' ? luggageSize : undefined,
          luggageCount: serviceType === 'LUGGAGE' ? luggageCount : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Unable to confirm basement reservation.')
      } else {
        setReceipt(data.reservation)
        setOccupiedSpaces((prev) => [...prev, selectedSpace])
      }
    } catch {
      setError('Network error while reserving basement service.')
    }
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3]">
      <AureliaTopNav />

      <section className="relative h-[40vh] min-h-[290px] overflow-hidden border-b border-white/10">
        <img
          src={VERIFIED_LOCAL_ASSETS.valetBasement}
          alt="Aurelia Basement Valet and Parking"
          className="h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/55 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8">
          <div className="inline-flex w-fit items-center gap-2 border border-[#c5a059]/35 bg-[#c5a059]/10 px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-[#e2c285]">
            <ShieldCheck className="h-3.5 w-3.5" /> Levels P1 &amp; P2 · Masked Privacy Enforcement
          </div>
          <h1 className="mt-4 font-serif text-4xl tracking-tight text-white sm:text-5xl">
            Parking, Valet &amp; Luggage Vault
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#b8b0a4]">
            Reserve dedicated EV/valet arrival bays on P1 or climate-controlled luggage lockers on P2. Customer license plates are masked and never exposed to other visitors.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-3">
          {[
            { id: 'PARKING' as ServiceType, label: 'Self-Park & EV Bay (P1)', icon: CarFront },
            { id: 'VALET' as ServiceType, label: 'White-Glove Valet (P1)', icon: KeyRound },
            { id: 'LUGGAGE' as ServiceType, label: 'Luggage Lockers (P2)', icon: Luggage },
          ].map((tab) => {
            const Icon = tab.icon
            const active = serviceType === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setServiceType(tab.id)
                  setReceipt(null)
                  setError('')
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs uppercase tracking-[0.2em] transition ${
                  active
                    ? 'border-[#c5a059] bg-[#c5a059] font-semibold text-black'
                    : 'border-white/15 bg-white/[0.03] text-[#d5cdc0] hover:border-white/30'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#c5a059]">
                  Level {floorCode} Bay Map · {startDate}
                </p>
                <h2 className="mt-1 font-serif text-2xl text-white">Select Available Space</h2>
              </div>
              <span className="text-xs text-[#e2c285]">₹{hourlyRate}/hr</span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {spaces.map((code) => {
                const isOccupied = occupiedSpaces.includes(code)
                const isSelected = selectedSpace === code
                return (
                  <button
                    key={code}
                    type="button"
                    disabled={isOccupied}
                    onClick={() => setSelectedSpace(code)}
                    className={`rounded-2xl border p-4 text-center transition ${
                      isOccupied
                        ? 'cursor-not-allowed border-rose-500/20 bg-rose-500/10 text-rose-300/60 line-through'
                        : isSelected
                        ? 'border-[#c5a059] bg-[#c5a059]/20 text-white'
                        : 'border-white/15 bg-black/40 text-[#d8d0c4] hover:border-[#c5a059]/50'
                    }`}
                  >
                    <p className="font-mono text-sm font-semibold">{code}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.2em]">
                      {isOccupied ? 'Reserved' : isSelected ? 'Selected' : 'Open'}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#101014] p-6 sm:p-8 lg:col-span-5">
            {receipt ? (
              <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-xs font-semibold uppercase tracking-[0.22em]">
                    Basement Bay Secured
                  </span>
                </div>
                <p className="font-mono text-2xl font-bold text-white">{receipt.bookingCode}</p>
                <div className="space-y-1 text-sm text-[#ddd5c8]">
                  <p>
                    Floor {receipt.floorCode} · Space {receipt.spaceCode}
                  </p>
                  {receipt.vehicleNumberMasked && (
                    <p>Protected Plate: {receipt.vehicleNumberMasked}</p>
                  )}
                  <p>Duration: {receipt.durationHours} hours</p>
                  <p className="font-semibold text-[#e2c285]">
                    Fee Due on Arrival: ₹{receipt.totalAmount.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="w-full rounded-full border border-white/20 py-2.5 text-xs uppercase tracking-[0.2em] text-white hover:border-[#c5a059]"
                >
                  New Basement Booking
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#c5a059]">
                  Reservation Details
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                      Arrival Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                      Duration (Hours)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={48}
                      value={durationHours}
                      onChange={(e) => setDurationHours(Math.max(1, Number(e.target.value)))}
                      required
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                    Guest Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name for security gate pass"
                    required
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                  />
                </div>

                {serviceType !== 'LUGGAGE' ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                        Vehicle Type
                      </label>
                      <select
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                      >
                        <option value="Luxury Sedan / EV">Luxury Sedan / EV</option>
                        <option value="SUV / Crossover">SUV / Crossover</option>
                        <option value="Two-Wheeler Premium">Two-Wheeler Premium</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                        Vehicle Plate (Masked)
                      </label>
                      <input
                        type="text"
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value)}
                        placeholder="e.g. GJ18AB4920"
                        required
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm uppercase text-white outline-none focus:border-[#c5a059]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                        Locker Size
                      </label>
                      <select
                        value={luggageSize}
                        onChange={(e) => setLuggageSize(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                      >
                        <option value="Small Carry-On">Small Carry-On</option>
                        <option value="Cabin + Check-in">Cabin + Check-in</option>
                        <option value="Large Trunk / Stroller">Large Trunk / Stroller</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                        Bag Quantity
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={luggageCount}
                        onChange={(e) => setLuggageCount(Math.max(1, Number(e.target.value)))}
                        required
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm">
                  <span className="text-[#a8a095]">Transparent Charge</span>
                  <span className="font-serif text-xl text-[#e2c285]">
                    ₹{totalCharge.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !selectedSpace}
                  className="w-full rounded-full bg-[#c5a059] py-3.5 text-xs font-semibold uppercase tracking-[0.24em] text-[#08080a] transition hover:bg-[#d8b46d] disabled:opacity-50"
                >
                  {submitting ? 'Confirming Bay...' : `Reserve ${selectedSpace || 'Space'}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

