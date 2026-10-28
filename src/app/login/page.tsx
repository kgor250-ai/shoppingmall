'use client'

import React, { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { loginAction } from '@/actions/auth'
import { AureliaMonogram } from '@/components/aurelia/AureliaMonogram'
import {
  ShieldCheck,
  Store,
  User,
  Loader2,
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  ArrowRight,
  CheckCircle,
} from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const fromParam = searchParams.get('from') || ''
  const errorParam = searchParams.get('error') || ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [activeRoleTab, setActiveRoleTab] = useState<'admin' | 'owner' | 'customer'>('admin')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [loginSuccess, setLoginSuccess] = useState(false)

  // Quick preset accounts
  const quickAccounts = {
    admin: { email: 'admin1@gmail.com', pass: 'admin123', label: 'Maison Admin', desc: 'Full System Control' },
    owner: { email: 'owner1@gmail.com', pass: 'owner123', label: 'Boutique Owner', desc: 'Store & Inventory' },
    customer: { email: 'customer1@gmail.com', pass: 'customer123', label: 'VIP Black Member', desc: 'Concierge & Wallet' },
  }

  const getUrlError = () => {
    if (errorParam === 'access_denied' || errorParam === 'unauthorized') {
      return 'Access Denied: You do not have permission to access that protected portal. Please sign in with authorized credentials.'
    }
    if (errorParam === 'session_expired') {
      return 'Your VIP session has expired. Please authenticate again.'
    }
    return null
  }

  const handleSelectRole = (role: 'admin' | 'owner' | 'customer') => {
    setActiveRoleTab(role)
    setEmail(quickAccounts[role].email)
    setPassword(quickAccounts[role].pass)
    setErrorMessage(null)
  }

  const handleSubmit = async (e?: React.FormEvent, customEmail?: string, customPass?: string) => {
    if (e) e.preventDefault()

    const submitEmail = (customEmail || email).trim().toLowerCase()
    const submitPass = customPass || password

    if (!submitEmail) {
      setErrorMessage('Please enter your email address.')
      return
    }

    if (!submitPass) {
      setErrorMessage('Please enter your password.')
      return
    }

    setIsLoading(true)
    setErrorMessage(null)

    try {
      const formData = new FormData()
      formData.append('email', submitEmail)
      formData.append('password', submitPass)
      if (fromParam) formData.append('redirectTo', fromParam)

      const result = await loginAction(null, formData)
      if (result && result.error) {
        setErrorMessage(result.error)
        setIsLoading(false)
      } else {
        setLoginSuccess(true)
      }
    } catch (err: any) {
      // In Next.js, redirect() throws a NEXT_REDIRECT exception which triggers page transition
      if (err?.message === 'NEXT_REDIRECT' || err?.digest?.includes('NEXT_REDIRECT')) {
        setLoginSuccess(true)
        return
      }
      console.error('Sign in exception:', err)
      setErrorMessage('Unable to connect to authentication server. Please retry.')
      setIsLoading(false)
    }
  }

  const displayError = errorMessage || getUrlError()

  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Return to public site link */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-sans tracking-wider text-[#e8e2d8]/60 hover:text-[#c5a059] transition-colors py-1.5 px-3 rounded-full bg-white/[0.03] hover:bg-white/[0.08] border border-white/5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Grand Atrium</span>
        </Link>

        <span className="text-[10px] uppercase tracking-[0.25em] text-[#c5a059] font-medium hidden sm:inline">
          Aurelia Secure Gateway
        </span>
      </div>

      {/* Main Glassmorphic Card */}
      <div className="relative rounded-3xl p-8 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] border border-[#c5a059]/30 bg-[#0d0c13]/95 backdrop-blur-2xl overflow-hidden">
        {/* Subtle Decorative Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 rounded-full bg-[#c5a059]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 rounded-full bg-[#9a7837]/10 blur-3xl pointer-events-none" />

        {/* Brand Monogram Header */}
        <div className="flex flex-col items-center text-center mb-8 relative z-10">
          <div className="mb-3.5">
            <AureliaMonogram className="h-14 w-14" />
          </div>
          <span className="text-[11px] font-sans uppercase tracking-[0.35em] text-[#c5a059] font-medium mb-1">
            Maison Authentication
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#fbf8f3] font-light tracking-wide">
            Sign In to Portal
          </h1>
          <p className="text-xs text-[#e8e2d8]/60 mt-1.5 font-sans font-light max-w-xs">
            Authenticate to manage store operations, catalog inventory, or access VIP privileges.
          </p>

          {fromParam && (
            <div className="mt-3 text-[11px] text-[#e6ca85] bg-[#c5a059]/10 border border-[#c5a059]/30 px-3.5 py-1 rounded-full font-sans tracking-wide">
              Sign in to continue to requested portal
            </div>
          )}
        </div>

        {/* Quick Role Selection Tabs */}
        <div className="mb-6 relative z-10">
          <span className="text-[10px] font-sans uppercase tracking-widest text-[#e8e2d8]/50 block mb-2 text-center">
            Select Role for 1-Click Access
          </span>
          <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-white/[0.02] border border-white/5">
            {[
              { id: 'admin', label: 'Admin', icon: ShieldCheck, color: 'text-amber-400' },
              { id: 'owner', label: 'Boutique', icon: Store, color: 'text-emerald-400' },
              { id: 'customer', label: 'VIP Guest', icon: User, color: 'text-blue-400' },
            ].map((role) => {
              const Icon = role.icon
              const isSelected = activeRoleTab === role.id
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleSelectRole(role.id as any)}
                  className={`py-2 px-1.5 rounded-xl text-xs font-sans tracking-wider transition-all flex flex-col items-center gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-[#c5a059] text-[#0a0a0c] font-bold shadow-lg shadow-[#c5a059]/25 scale-[1.02]'
                      : 'text-[#e8e2d8]/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isSelected ? 'text-[#0a0a0c]' : role.color}`} />
                  <span className="text-[11px]">{role.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Error Alert Display */}
        {displayError && (
          <div
            role="alert"
            className="mb-6 text-xs font-sans text-rose-300 bg-rose-500/10 border border-rose-500/30 p-3.5 rounded-2xl flex items-center gap-2.5 animate-fade-in relative z-10"
          >
            <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-400" />
            <span className="leading-relaxed">{displayError}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={(e) => handleSubmit(e)} className="space-y-4 relative z-10">
          {/* Email Field */}
          <div>
            <label className="text-[10px] font-sans uppercase tracking-widest text-[#e8e2d8]/70 block mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#c5a059]" />
              <input
                type="email"
                placeholder="Enter email (e.g. admin1@gmail.com)"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errorMessage) setErrorMessage(null)
                }}
                disabled={isLoading}
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#c5a059]/50 focus:border-[#c5a059] focus:outline-none text-xs text-[#fbf8f3] placeholder-[#e8e2d8]/30 font-sans tracking-wide transition-all disabled:opacity-50"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-sans uppercase tracking-widest text-[#e8e2d8]/70">
                Password
              </label>
              <span className="text-[10px] font-mono text-[#c5a059]">
                Demo: {quickAccounts[activeRoleTab].pass}
              </span>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#c5a059]" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errorMessage) setErrorMessage(null)
                }}
                disabled={isLoading}
                required
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#c5a059]/50 focus:border-[#c5a059] focus:outline-none text-xs text-[#fbf8f3] placeholder-[#e8e2d8]/30 font-sans tracking-wide transition-all disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || loginSuccess}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#9a7837] text-[#0a0a0c] text-xs font-sans uppercase tracking-[0.22em] font-bold hover:shadow-[0_0_30px_rgba(197,160,89,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Authenticating with Maison...</span>
              </>
            ) : loginSuccess ? (
              <>
                <CheckCircle className="h-4 w-4 text-[#0a0a0c]" />
                <span>Redirecting to Dashboard...</span>
              </>
            ) : (
              <>
                <span>Sign In to {quickAccounts[activeRoleTab].label}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick 1-Click Launch Footer */}
        <div className="pt-6 mt-6 border-t border-white/10 relative z-10">
          <div className="flex items-center justify-between text-[10px] font-sans uppercase tracking-widest text-[#e8e2d8]/50 mb-3">
            <span>Instant Access:</span>
            <span className="text-[#c5a059] flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> One-Click Sign In
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleSubmit(undefined, 'admin1@gmail.com', 'admin123')}
              className="p-2 rounded-xl border border-[#c5a059]/30 bg-[#c5a059]/10 hover:bg-[#c5a059]/20 text-[10px] font-sans text-[#e6ca85] transition-all text-center cursor-pointer disabled:opacity-50"
            >
              <div className="font-bold">Admin</div>
              <div className="text-[9px] text-[#e8e2d8]/50 font-mono">admin123</div>
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleSubmit(undefined, 'owner1@gmail.com', 'owner123')}
              className="p-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-[10px] font-sans text-emerald-300 transition-all text-center cursor-pointer disabled:opacity-50"
            >
              <div className="font-bold">Boutique</div>
              <div className="text-[9px] text-[#e8e2d8]/50 font-mono">owner123</div>
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleSubmit(undefined, 'customer1@gmail.com', 'customer123')}
              className="p-2 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-[10px] font-sans text-blue-300 transition-all text-center cursor-pointer disabled:opacity-50"
            >
              <div className="font-bold">Customer</div>
              <div className="text-[9px] text-[#e8e2d8]/50 font-mono">customer123</div>
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-[#e8e2d8]/40 text-[11px] font-sans tracking-wider mt-6">
        &copy; 2026 AURELIA Luxury Mall · Security Protocol Powered by Next.js & Jose
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Architectural Atmosphere */}
      <div className="absolute inset-0 bg-radial from-[#19151e] via-[#08080a] to-[#050507] opacity-90" />
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(197,160,89,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(197,160,89,0.15) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <Suspense
        fallback={
          <div className="flex items-center justify-center text-[#c5a059] gap-3">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-xs font-sans uppercase tracking-[0.25em]">Loading Maison Portal...</span>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  )
}
