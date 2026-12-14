'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, Compass, Sparkles } from 'lucide-react'
import { VERIFIED_LOCAL_ASSETS } from '@/lib/assets'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll-driven Grand Arrival experience inspired by architectural building zoom storytelling:
 * Circular Mall Exterior -> Camera Push-In -> Grand Circular Atrium -> Interactive Explorer.
 */
export function GrandArrivalExperience() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const exteriorRef = useRef<HTMLDivElement>(null)
  const atriumRef = useRef<HTMLDivElement>(null)
  const [stageIndex, setStageIndex] = useState<0 | 1 | 2>(0)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    let raf: number | null = null
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mq?.matches) {
      raf = requestAnimationFrame(() => setReducedMotion(true))
      return () => {
        if (raf !== null) cancelAnimationFrame(raf)
      }
    }

    const ctx = gsap.context(() => {
      if (!sectionRef.current || !exteriorRef.current || !atriumRef.current) return

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.75,
          onUpdate: (self) => {
            const p = self.progress
            if (p < 0.36) setStageIndex(0)
            else if (p < 0.72) setStageIndex(1)
            else setStageIndex(2)
          },
        },
      })

      tl.fromTo(
        exteriorRef.current,
        { scale: 1, opacity: 1 },
        { scale: 1.55, opacity: 0.12, ease: 'power2.inOut', duration: 1 },
        0
      )
      tl.fromTo(
        atriumRef.current,
        { scale: 0.96, opacity: 0 },
        { scale: 1.08, opacity: 1, ease: 'power2.out', duration: 0.9 },
        0.35
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const stages = [
    {
      eyebrow: '01 · The Circular Exterior',
      title: 'AURELIA',
      subtitle:
        'An architectural limestone-and-glass rotunda rising above a calm reflecting pool.',
    },
    {
      eyebrow: '02 · Crossing the Threshold',
      title: 'THE GRAND ATRIUM',
      subtitle:
        'Four circular galleries linked by panoramic glass lifts, natural skylights, and quiet marble.',
    },
    {
      eyebrow: '03 · Floor-by-Floor Discovery',
      title: 'EXPLORE EVERY LEVEL',
      subtitle:
        'Step directly into flagship boutiques, fine dining terraces, cinemas, and valet suites.',
    },
  ]

  const currentStage = stages[stageIndex]

  return (
    <section
      id="hero"
      ref={sectionRef}
      className={reducedMotion ? 'relative min-h-screen bg-[#070709]' : 'relative h-[220vh] bg-[#070709]'}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Layer 1: Circular Mall Exterior */}
        <div
          ref={exteriorRef}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={VERIFIED_LOCAL_ASSETS.mallExterior}
            alt="Aurelia Circular Luxury Mall Exterior"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/35 to-[#070709]/70" />
        </div>

        {/* Layer 2: Grand Circular Atrium (revealed as camera pushes inside) */}
        <div
          ref={atriumRef}
          style={{ opacity: reducedMotion ? 0 : undefined }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={VERIFIED_LOCAL_ASSETS.atriumPanorama}
            alt="Aurelia Grand Circular Atrium"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/40 to-[#070709]/65" />
        </div>

        {/* Subtle Architectural Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(7,7,9,0.85)_100%)] pointer-events-none" />

        {/* Editorial Storytelling Foreground */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#c5a059]/35 bg-[#08080a]/70 backdrop-blur-md mb-6">
            <Sparkles className="h-3.5 w-3.5 text-[#c5a059]" />
            <span className="text-[11px] font-sans uppercase tracking-[0.28em] text-[#e6ca85]">
              {currentStage.eyebrow}
            </span>
          </div>

          <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-light tracking-[0.16em] text-[#fbf8f3] uppercase leading-[0.95] mb-5">
            {currentStage.title}
          </h1>

          <p className="max-w-2xl text-sm sm:text-base md:text-lg text-[#e8e2d8]/85 font-sans font-light leading-relaxed mb-9">
            {currentStage.subtitle}
          </p>

          {/* Direct Navigation & Skip Controls (never forces users to watch animation) */}
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#map"
              className="px-6 py-3.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#08080a] text-xs font-sans font-bold uppercase tracking-[0.22em] hover:opacity-95 transition-all flex items-center gap-2 shadow-xl"
            >
              <Compass className="h-4 w-4" />
              <span>Enter Building Explorer</span>
            </a>

            <Link
              href="/fashion-studio"
              className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 text-[#fbf8f3] text-xs font-sans font-semibold uppercase tracking-[0.22em] backdrop-blur-md transition-all flex items-center gap-2"
            >
              <span>Virtual Fashion Studio</span>
              <ArrowRight className="h-4 w-4 text-[#c5a059]" />
            </Link>

            <a
              href="#stores"
              className="px-5 py-3.5 rounded-full border border-white/15 hover:border-[#c5a059]/50 text-white/75 hover:text-white text-xs font-sans uppercase tracking-[0.2em] transition-colors"
            >
              Skip to Directory
            </a>
          </div>
        </div>

        {/* Scroll Progress Indicator */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/60">
          <span className="text-[10px] font-sans uppercase tracking-[0.28em]">
            Scroll to Enter Atrium
          </span>
          <ArrowDown className="h-4 w-4 text-[#c5a059] animate-bounce" />
        </div>
      </div>
    </section>
  )
}
