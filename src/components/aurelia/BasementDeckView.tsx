'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, BatteryCharging, Car, Compass, Luggage, ShieldCheck, Sparkles } from 'lucide-react'
import { ArchitecturalHotspot } from '@/data/mallCanonical'
import { Store3DData } from '@/data/mall3dData'

interface BasementDeckViewProps {
  floorId: 'P1' | 'P2'
  hotspots: ArchitecturalHotspot[]
  selectedStore: Store3DData | null
  onSelectHotspot: (hotspot: ArchitecturalHotspot) => void
  onExploreHotspot: (hotspot: ArchitecturalHotspot) => void
  onSelectFloor: (floor: string) => void
  reducedMotion?: boolean
}

export function BasementDeckView({
  floorId,
  hotspots,
  selectedStore,
  onSelectHotspot,
  onExploreHotspot,
  onSelectFloor,
  reducedMotion = false,
}: BasementDeckViewProps) {
  const isP1 = floorId === 'P1'

  return (
    <motion.div
      key={floorId}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative w-full h-full p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[#0b0d14] via-[#07080d] to-[#0a0c12] border border-[#c5a059]/30 flex flex-col justify-between overflow-y-auto custom-scrollbar"
    >
      {/* Blueprint ambient grid */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(rgba(197,160,89,0.7) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-sans uppercase tracking-[0.26em] text-[#c5a059] font-semibold">
              Subterranean Deck · {floorId}
            </span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl text-[#fbf8f3] font-medium tracking-wide mt-0.5">
            {isP1
              ? 'Basement Level P1 — Executive Valet & EV Supercharger Hub'
              : 'Basement Level P2 — Long-Stay Valet & Porter Luggage Vault'}
          </h3>
          <p className="text-xs text-white/55 mt-0.5">
            {isP1
              ? 'Direct panoramic glass elevator access to Ground Floor & upper retail levels.'
              : 'Climate-controlled secure overnight parking with direct boutique-to-trunk porter service.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] text-[#e6ca85] font-sans">
            {isP1 ? '250kW Fast Charging & Valet' : '24/7 CCTV & Vault Storage'}
          </div>
          <button
            onClick={() => onSelectFloor('G')}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] font-bold text-[11px] uppercase tracking-wider hover:opacity-95 transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
          >
            <span>Elevator to Ground</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Subterranean Bay Schematic */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-3 my-4">
        {isP1 ? (
          <>
            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#c5a059] uppercase tracking-wider mb-2.5">
                <Car className="h-3.5 w-3.5" />
                <span>Zone A — VIP Valet Bays</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'].map((bay, idx) => (
                  <div
                    key={bay}
                    className={`py-1.5 text-center rounded-lg text-[10px] font-mono font-bold border ${
                      idx % 3 === 0
                        ? 'bg-white/5 border-white/10 text-white/40'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    {bay}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10">
              <div className="flex items-center gap-2 text-[11px] font-bold text-sky-400 uppercase tracking-wider mb-2.5">
                <BatteryCharging className="h-3.5 w-3.5" />
                <span>Zone B — 250kW EV Chargers</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {['EV1', 'EV2', 'EV3', 'EV4', 'EV5', 'EV6', 'EV7', 'EV8'].map((bay, idx) => (
                  <div
                    key={bay}
                    className={`py-1.5 text-center rounded-lg text-[10px] font-mono font-bold border ${
                      idx === 2
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'bg-sky-500/10 border-sky-500/30 text-sky-300'
                    }`}
                  >
                    {bay}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#e6ca85] uppercase tracking-wider mb-2.5">
                <Compass className="h-3.5 w-3.5" />
                <span>Zone C — Mall Elevators</span>
              </div>
              <div className="space-y-2">
                <div className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between text-xs text-white/90">
                  <span>Panoramic Glass Lift</span>
                  <span className="text-[10px] text-emerald-400">Levels G–3</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between text-xs text-white/90">
                  <span>Porter Express Lift</span>
                  <span className="text-[10px] text-emerald-400">Active</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10">
              <div className="flex items-center gap-2 text-[11px] font-bold text-indigo-300 uppercase tracking-wider mb-2.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Sector A — Long-Stay Bays</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'].map((bay) => (
                  <div
                    key={bay}
                    className="py-1.5 text-center rounded-lg text-[10px] font-mono font-bold border bg-indigo-500/10 border-indigo-400/30 text-indigo-200"
                  >
                    {bay}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#c5a059] uppercase tracking-wider mb-2.5">
                <Luggage className="h-3.5 w-3.5" />
                <span>Sector B — Luggage Vault</span>
              </div>
              <p className="text-[11px] text-white/65 leading-relaxed">
                Biometric climate-locked luggage compartments with direct porter parcel transfer to your trunk.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10">
              <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-2.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Sector C — Vertical Access</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between text-xs text-white/90">
                <span>P2 Parking Elevator Lobby</span>
                <span className="text-[10px] text-emerald-400">Direct to G</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Interactive Basement Service Hotspots */}
      <div className="relative z-10 pt-2">
        <div className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059] font-semibold mb-3">
          Select a {floorId} Service Facility to Inspect or Explore
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {hotspots.map((hotspot) => {
            const isSelected = selectedStore?.id === hotspot.id
            return (
              <div
                key={hotspot.id}
                onClick={() => onSelectHotspot(hotspot)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#c5a059]/15 border-[#c5a059] shadow-[0_0_24px_rgba(197,160,89,0.28)]'
                    : 'bg-black/50 border-white/10 hover:border-[#c5a059]/60 hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest text-[#c5a059] font-bold">
                      {hotspot.shopNumber} · {hotspot.badge}
                    </span>
                    <h4 className="font-serif text-sm text-[#fbf8f3] font-semibold mt-0.5">
                      {hotspot.name}
                    </h4>
                  </div>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${
                      isSelected ? 'bg-[#d4af37] ring-4 ring-[#d4af37]/30' : 'bg-emerald-400'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <span className="text-[10px] text-white/50">{hotspot.wing}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectHotspot(hotspot)
                      onExploreHotspot(hotspot)
                    }}
                    className="px-3 py-1 rounded-full bg-[#c5a059] text-[#0a0a0c] text-[10px] font-bold uppercase tracking-wider hover:bg-[#e6ca85] transition-colors cursor-pointer"
                  >
                    Explore Service
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}

