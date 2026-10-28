'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { Sparkles, RotateCcw, Home } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global application error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3] flex items-center justify-center p-6">
      <div className="max-w-md w-full p-8 rounded-3xl bg-[#0f0e17] border border-[#c5a059]/30 text-center space-y-6 shadow-2xl">
        <div className="h-16 w-16 rounded-full bg-[#c5a059]/10 border border-[#c5a059]/30 flex items-center justify-center mx-auto text-[#c5a059]">
          <Sparkles className="h-8 w-8" />
        </div>

        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059] block mb-1">
            Aurelia Luxury Mall
          </span>
          <h2 className="font-serif text-2xl text-[#fbf8f3]">Experience Temporarily Interrupted</h2>
          <p className="text-xs text-[#e8e2d8]/60 mt-2 leading-relaxed">
            We encountered a temporary server error. Please refresh or return to the main atrium.
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="flex-1 py-3 rounded-full bg-[#c5a059] text-[#0a0a0c] text-xs font-sans font-bold uppercase tracking-wider hover:bg-[#d8b46e] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reload</span>
          </button>

          <Link
            href="/"
            className="flex-1 py-3 rounded-full bg-white/5 border border-white/10 text-xs font-sans text-white hover:border-[#c5a059] transition-colors flex items-center justify-center gap-2"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Grand Atrium</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
