'use client'

import React, { useEffect, useState } from 'react'
import { Gamepad2, Users, Clock, CheckCircle2, Sparkles } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { VERIFIED_LOCAL_ASSETS } from '@/lib/assets'

interface GamingActivity {
  id: string
  name: string
  pricePerPerson: number
  durationMinutes: number
  maxCapacity: number
}

const TIME_SLOTS = ['11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM', '07:30 PM', '09:30 PM']

const ACTIVITY_META: Record<string, { badge: string; floor: string; suite: string; description: string }> = {
  'nexus-f1-sim': {
    badge: 'Motion Telemetry',
    floor: 'Level 3',
    suite: 'Suite 304',
    description: 'Full-chassis hydraulic force-feedback cockpit with curved triple-display telemetry.',
  },
  'nexus-vr-pod': {
    badge: 'Spatial Immersion',
    floor: 'Level 3',
    suite: 'Suite 304',
    description: 'Arena-scale wireless spatial headsets with multi-player tactical environments.',
  },
  'nexus-bowling': {
    badge: 'Private Lane',
    floor: 'Level 3',
    suite: 'Suite 304',
    description: 'Boutique six-lane charcoal maple deck with lounge seating and acoustic dampening.',
  },
  'wonderland-play': {
    badge: 'Junior Lounge',
    floor: 'Level 3',
    suite: 'Suite 306',
    description: 'Supervised sensory climbing studio, Montessori timber craft zone, and parent cafe overlook.',
  },
}

export default function GamingPage() {
  const [activities, setActivities] = useState<GamingActivity[]>([])
  const [selectedId, setSelectedId] = useState('nexus-f1-sim')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2])
  const [participants, setParticipants] = useState(2)
  const [customerName, setCustomerName] = useState('')
  const [bookedParticipants, setBookedParticipants] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reservation, setReservation] = useState<{
    bookingCode: string
    activityName: string
    date: string
    timeSlot: string
    participants: number
    totalAmount: number
  } | null>(null)

  const selectedActivity = activities.find((a) => a.id === selectedId)

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ activityId: selectedId, date, timeSlot })
    fetch(`/api/bookings/gaming?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return
        if (Array.isArray(data.activities)) {
          setActivities(data.activities)
        }
        setBookedParticipants(Number(data.bookedParticipants || 0))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [selectedId, date, timeSlot])

  const remainingSlots = selectedActivity
    ? Math.max(0, selectedActivity.maxCapacity - bookedParticipants)
    : 0

  const estimatedTotal = selectedActivity ? selectedActivity.pricePerPerson * participants : 0

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings/gaming', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activityId: selectedId,
          date,
          timeSlot,
          participants,
          customerName,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Unable to confirm slot.')
      } else {
        setReservation(data.reservation)
        setBookedParticipants((prev) => prev + participants)
      }
    } catch {
      setError('Network error while checking slot availability.')
    }
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3]">
      <AureliaTopNav />

      <section className="relative h-[42vh] min-h-[300px] overflow-hidden border-b border-white/10">
        <img
          src={VERIFIED_LOCAL_ASSETS.gamingArena}
          alt="NEXUS Arena at Aurelia"
          className="h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/55 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8">
          <div className="inline-flex w-fit items-center gap-2 border border-[#c5a059]/35 bg-[#c5a059]/10 px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-[#e2c285]">
            <Gamepad2 className="h-3.5 w-3.5" /> Level 3 · NEXUS Arena &amp; Wonderland
          </div>
          <h1 className="mt-4 font-serif text-4xl tracking-tight text-white sm:text-5xl">
            Gaming &amp; Spatial Entertainment
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#b8b0a4]">
            Live capacity-checked session booking across F1 telemetry rigs, wireless VR immersion pods, private bowling lanes, and supervised kids soft-play.
          </p>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-4 lg:col-span-7">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#c5a059]">
            Select Supported Experience
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {activities.map((act) => {
              const meta = ACTIVITY_META[act.id]
              const active = act.id === selectedId
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(act.id)
                    setReservation(null)
                    setError('')
                  }}
                  className={`rounded-2xl border p-5 text-left transition ${
                    active
                      ? 'border-[#c5a059] bg-[#14120e]'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#c5a059]">
                    <span>{meta?.badge || 'Arena Pass'}</span>
                    <span>
                      {meta?.floor || 'Level 3'} · {meta?.suite || 'Suite 304'}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-xl text-white">{act.name}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#a8a095]">
                    {meta?.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#dfd7c9]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#c5a059]" /> {act.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#c5a059]" /> Max {act.maxCapacity}
                    </span>
                    <span className="font-semibold text-[#e2c285]">₹{act.pricePerPerson}/guest</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/10 bg-[#101014] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#c5a059]">
                  Real-Time Capacity Check
                </p>
                <h3 className="mt-1 font-serif text-2xl text-white">
                  {selectedActivity?.name || 'Select an experience'}
                </h3>
              </div>
              <Sparkles className="h-5 w-5 text-[#c5a059]" />
            </div>

            {reservation ? (
              <div className="mt-6 space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-xs font-semibold uppercase tracking-[0.22em]">
                    Arena Pass Confirmed
                  </span>
                </div>
                <p className="font-mono text-2xl font-bold text-white">{reservation.bookingCode}</p>
                <div className="space-y-1 text-sm text-[#d9d2c7]">
                  <p>{reservation.activityName}</p>
                  <p>
                    {reservation.date} · {reservation.timeSlot} · {reservation.participants} guests
                  </p>
                  <p className="font-semibold text-[#e2c285]">
                    Total Payable at Lounge: ₹{reservation.totalAmount.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReservation(null)}
                  className="w-full rounded-full border border-white/20 py-2.5 text-xs uppercase tracking-[0.2em] text-white hover:border-[#c5a059]"
                >
                  Reserve Another Slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserve} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.22em] text-[#a8a095]">
                      Session Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.22em] text-[#a8a095]">
                      Participants (Remaining: {remainingSlots})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, remainingSlots)}
                      value={participants}
                      onChange={(e) => setParticipants(Math.max(1, Number(e.target.value)))}
                      required
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.22em] text-[#a8a095]">
                    Time Slot
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`rounded-xl border py-2 text-xs transition ${
                          timeSlot === slot
                            ? 'border-[#c5a059] bg-[#c5a059] font-semibold text-black'
                            : 'border-white/15 bg-white/5 text-[#d7cfc2] hover:border-white/30'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.22em] text-[#a8a095]">
                    Guest Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter lead guest name"
                    required
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm">
                  <span className="text-[#a8a095]">Estimated Total</span>
                  <span className="font-serif text-xl text-[#e2c285]">
                    ₹{estimatedTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || remainingSlots < 1}
                  className="w-full rounded-full bg-[#c5a059] py-3.5 text-xs font-semibold uppercase tracking-[0.24em] text-[#08080a] transition hover:bg-[#d8b46d] disabled:opacity-50"
                >
                  {submitting
                    ? 'Verifying Slot Capacity...'
                    : remainingSlots < 1
                    ? 'Slot Fully Booked'
                    : 'Confirm Gaming Slot'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

