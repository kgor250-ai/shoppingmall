'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RotateCcw, Home, Building2 } from 'lucide-react'

export default function LoginError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Login route error caught:', error)
  }, [error])

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 40%, #0f2744 100%)',
      }}
    >
      <div className="relative w-full max-w-md p-8 rounded-2xl shadow-2xl border border-white/10 bg-[#0f172a]/90 backdrop-blur-xl text-center space-y-6">
        <div className="h-16 w-16 rounded-2xl mx-auto flex items-center justify-center bg-rose-500/10 border border-rose-500/20 text-rose-400">
          <AlertCircle className="h-8 w-8" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white tracking-wide">
            Sign In Temporarily Unavailable
          </h2>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            A temporary connection issue occurred while loading authentication. You can reload or return to the main shopping mall portal.
          </p>
          {error.digest && (
            <p className="text-[10px] text-slate-500 mt-1 font-mono">
              Error Ref: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="flex-1 py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Return to Mall</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
