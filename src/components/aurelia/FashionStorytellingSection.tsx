'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Sparkles } from 'lucide-react'
import { VERIFIED_LOCAL_ASSETS } from '@/lib/assets'

gsap.registerPlugin(ScrollTrigger)

const CHAPTERS = [
  {
    step: '01',
    headline: 'TAILORED IN OBSIDIAN.',
    caption: 'Super 120s virgin wool structured for sharp architectural shoulder lines.',
    image: VERIFIED_LOCAL_ASSETS.studioMaleObsidian,
    ctaLabel: 'Explore Veyron Atelier',
    ctaHref: '/stores/veyron-atelier',
  },
  {
    step: '02',
    headline: 'STITCHED BY HAND.',
    caption: 'Pick-stitched notch lapels, horn buttons, and tactile fabric precision.',
    image: VERIFIED_LOCAL_ASSETS.blazerFabricDetail,
    ctaLabel: 'Inspect Tailoring Detail',
    ctaHref: '/products/obsidian-virgin-wool-tailored-blazer',
  },
  {
    step: '03',
    headline: 'DRAPED IN CHAMPAGNE.',
    caption: 'Silk-wool gabardine and fluid silhouettes styled across curated model looks.',
    image: VERIFIED_LOCAL_ASSETS.studioFemaleChampagne,
    ctaLabel: 'Enter Fashion Studio',
    ctaHref: '/fashion-studio',
  },
]

/**
 * Scroll-driven editorial fashion campaign inspired by high-impact interactive storytelling.
 */
export function FashionStorytellingSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeChapter, setActiveChapter] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mq?.matches) return

    const ctx = gsap.context(() => {
      if (!containerRef.current) return
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top center',
        end: 'bottom center',
        onUpdate: (self) => {
          const idx = Math.min(
            CHAPTERS.length - 1,
            Math.floor(self.progress * CHAPTERS.length)
          )
          setActiveChapter(idx)
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  const chapter = CHAPTERS[activeChapter]

  return (
    <section
      ref={containerRef}
      className="relative bg-[#060608] border-y border-white/10 py-24 px-6 md:px-12 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Editorial Typography & Chapter Switcher */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-[11px] font-sans uppercase tracking-[0.3em] text-[#c5a059]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Aurelia Fashion Campaign</span>
          </div>

          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-[#fbf8f3] leading-[1.02] tracking-wide">
            {chapter.headline}
          </h2>

          <p className="text-sm sm:text-base text-[#e8e2d8]/75 font-sans font-light leading-relaxed max-w-xl">
            {chapter.caption}
          </p>

          {/* Interactive Chapter Selector */}
          <div className="space-y-2.5 pt-2">
            {CHAPTERS.map((c, idx) => (
              <button
                key={c.step}
                type="button"
                onClick={() => setActiveChapter(idx)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                  activeChapter === idx
                    ? 'bg-white/[0.06] border-[#c5a059]/60 text-[#fbf8f3]'
                    : 'bg-transparent border-white/10 text-white/55 hover:text-white hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#c5a059]">{c.step}</span>
                  <span className="font-serif text-sm tracking-wide">{c.headline}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#c5a059]" />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/fashion-studio"
              className="px-6 py-3.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-sans font-bold uppercase tracking-[0.22em] hover:opacity-95 transition-all inline-flex items-center gap-2"
            >
              <span>Open Virtual Fashion Studio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={chapter.ctaHref}
              className="px-5 py-3.5 rounded-full border border-white/20 hover:border-[#c5a059] text-xs font-sans uppercase tracking-[0.2em] text-[#fbf8f3] transition-colors"
            >
              {chapter.ctaLabel}
            </Link>
          </div>
        </div>

        {/* Right Photorealistic Editorial Frame */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[3/4] max-h-[620px] w-full mx-auto rounded-2xl overflow-hidden border border-white/15 bg-[#0d0c11] shadow-2xl">
            <img
              key={chapter.image}
              src={chapter.image}
              alt={chapter.headline}
              className="w-full h-full object-cover object-top transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-transparent to-transparent opacity-70 pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
              <div>
                <div className="text-[10px] font-sans uppercase tracking-[0.26em] text-[#c5a059]">
                  Look {chapter.step} / 03
                </div>
                <div className="font-serif text-lg text-[#fbf8f3] mt-0.5">
                  {chapter.headline}
                </div>
              </div>
              <Link
                href={chapter.ctaHref}
                className="px-3.5 py-2 rounded-full bg-black/75 border border-[#c5a059]/50 text-[10px] uppercase tracking-wider text-[#e6ca85] backdrop-blur-md hover:bg-[#c5a059] hover:text-black transition-colors"
              >
                View
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

