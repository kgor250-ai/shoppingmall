'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ShieldCheck, CheckCircle2, CreditCard, Truck, Store } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { useCart } from '@/context/CartContext'

export default function CheckoutPage() {
  const { items, subtotal, discountAmount, taxAmount, deliveryFee, grandTotal, appliedCoupon, clearCart } =
    useCart()

  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [shippingAddress, setShippingAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('SANDBOX_UPI')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [orderReceipt, setOrderReceipt] = useState<{
    orderNumber: string
    paymentRef: string
    paymentStatus: string
    total: number
    customerName: string
  } | null>(null)

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
            selectedSize: i.selectedSize,
          })),
          customerName,
          customerPhone,
          customerEmail,
          deliveryMethod,
          shippingAddress,
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Server checkout validation failed.')
      } else {
        setOrderReceipt(data.order)
        clearCart()
      }
    } catch {
      setError('Network error while validating sandbox order.')
    }
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3]">
      <AureliaTopNav />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#c5a059]">
              <ShieldCheck className="h-3.5 w-3.5" /> Server-Validated Sandbox Transaction
            </p>
            <h1 className="mt-2 font-serif text-4xl text-white">Aurelia Sandbox Checkout</h1>
          </div>
          <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-[11px] text-amber-200">
            Demonstration Mode — No Live Card Charge
          </span>
        </div>

        {orderReceipt ? (
          <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-8 sm:p-10">
            <div className="flex items-center gap-2 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
              <span className="text-xs font-semibold uppercase tracking-[0.24em]">
                Order Verified &amp; Persisted ({orderReceipt.paymentStatus})
              </span>
            </div>
            <h2 className="mt-4 font-serif text-3xl text-white">{orderReceipt.orderNumber}</h2>
            <p className="mt-2 text-sm text-[#d9d2c7]">
              Sandbox Reference: <span className="font-mono text-white">{orderReceipt.paymentRef}</span> · Customer:{' '}
              {orderReceipt.customerName}
            </p>
            <p className="mt-3 font-serif text-2xl text-[#e2c285]">
              Authorized Total: ₹{orderReceipt.total.toLocaleString('en-IN')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/account"
                className="rounded-full bg-[#c5a059] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-black"
              >
                View in Account Receipts
              </Link>
              <Link
                href="/explore"
                className="rounded-full border border-white/20 px-6 py-3 text-xs uppercase tracking-[0.2em] text-white"
              >
                Return to Mall
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-10 text-center">
            <p className="text-sm text-[#b8b0a4]">No items in your bag for checkout.</p>
            <Link
              href="/explore"
              className="mt-5 inline-block rounded-full bg-[#c5a059] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-black"
            >
              Browse Boutiques
            </Link>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 rounded-3xl border border-white/10 bg-[#101014] p-6 sm:p-8 lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${
                    deliveryMethod === 'delivery'
                      ? 'border-[#c5a059] bg-[#c5a059]/15'
                      : 'border-white/15 bg-black/40'
                  }`}
                >
                  <Truck className="h-5 w-5 text-[#c5a059]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em]">White-Glove Courier</p>
                    <p className="text-[11px] text-[#a8a095]">Free above ₹5,000</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#c5a059] bg-[#c5a059]/15'
                      : 'border-white/15 bg-black/40'
                  }`}
                >
                  <Store className="h-5 w-5 text-[#c5a059]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em]">Mall Concierge Pickup</p>
                    <p className="text-[11px] text-[#a8a095]">Ready in 60 mins at Atrium</p>
                  </div>
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter recipient full name"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 9XXXXXXXXX"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                  Email for Digital Receipt (Optional)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                />
              </div>

              {deliveryMethod === 'delivery' && (
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                    Delivery Address
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House / Street / City / PIN"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c5a059]"
                  />
                </div>
              )}

              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-[#a8a095]">
                  Sandbox Payment Method (No Card Data Stored)
                </label>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {[
                    { id: 'SANDBOX_UPI', label: 'Sandbox UPI' },
                    { id: 'SANDBOX_CARD', label: 'Sandbox Card' },
                    { id: 'SANDBOX_COD', label: 'Concierge COD' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs ${
                        paymentMethod === pm.id
                          ? 'border-[#c5a059] bg-[#c5a059] font-semibold text-black'
                          : 'border-white/15 bg-black/40 text-[#d5cdc0]'
                      }`}
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                  {error}
                </p>
              )}
            </div>

            <aside className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 lg:col-span-5">
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#c5a059]">
                Server-Verified Breakdown
              </p>
              <div className="mt-4 space-y-3 border-b border-white/10 pb-4">
                {items.map((item) => (
                  <div key={item.product.id} className="flex justify-between text-xs text-[#d5cdc0]">
                    <span>
                      {item.product.name} × {item.quantity}
                    </span>
                    <span>₹{((item.product.price || 0) * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 text-sm text-[#d5cdc0]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-300">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>-₹{Math.round(discountAmount).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST (12%)</span>
                  <span>₹{Math.round(taxAmount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Courier</span>
                  <span>{deliveryFee === 0 ? 'Complimentary' : `₹${deliveryFee}`}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 font-serif text-xl text-white">
                  <span>Total Payable</span>
                  <span className="text-[#e2c285]">
                    ₹{Math.round(grandTotal).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-full bg-[#c5a059] py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#d8b46d] disabled:opacity-50"
              >
                {submitting ? 'Validating Stock & Prices...' : 'Authorize Sandbox Order'}
              </button>
            </aside>
          </form>
        )}
      </main>
    </div>
  )
}

