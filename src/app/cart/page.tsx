'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { useCart } from '@/context/CartContext'

export default function CartPage() {
  const {
    items,
    totalCount,
    subtotal,
    discountAmount,
    taxAmount,
    deliveryFee,
    grandTotal,
    appliedCoupon,
    removeFromCart,
    updateQuantity,
    applyCoupon,
    removeCoupon,
  } = useCart()

  const [couponInput, setCouponInput] = useState('')
  const [couponMsg, setCouponMsg] = useState('')

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    if (!couponInput.trim()) return
    const result = applyCoupon(couponInput)
    setCouponMsg(result.message)
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-[#fbf8f3]">
      <AureliaTopNav />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#c5a059]">
              Aurelia Boutique Bag
            </p>
            <h1 className="mt-2 font-serif text-4xl text-white">
              Shopping Bag ({totalCount})
            </h1>
          </div>
          <Link
            href="/explore"
            className="text-xs uppercase tracking-[0.2em] text-[#d5cdc0] hover:text-[#e2c285]"
          >
            Continue Exploring Mall
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="mt-16 rounded-3xl border border-white/10 bg-white/[0.02] p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#c5a059]" />
            <h2 className="mt-4 font-serif text-2xl text-white">Your Aurelia bag is empty</h2>
            <p className="mt-2 text-sm text-[#a8a095]">
              Discover curated collections inside our fictional maisons or configure a look in the Virtual Fashion Studio.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/explore"
                className="rounded-full bg-[#c5a059] px-6 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black"
              >
                Explore 2.5D Mall
              </Link>
              <Link
                href="/fashion-studio"
                className="rounded-full border border-white/20 px-6 py-3 text-xs uppercase tracking-[0.22em] text-white hover:border-[#c5a059]"
              >
                Open Fashion Studio
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedSize || 'std'}`}
                  className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-24 w-20 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#c5a059]">
                        {item.product.brand}
                      </p>
                      <h3 className="mt-1 font-serif text-lg text-white">{item.product.name}</h3>
                      {item.selectedSize && (
                        <p className="mt-0.5 text-xs text-[#a8a095]">Size: {item.selectedSize}</p>
                      )}
                      <p className="mt-1 text-sm font-medium text-[#e2c285]">
                        ₹{(item.product.price || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 text-[#d5cdc0] hover:text-white"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="p-1 text-[#d5cdc0] hover:text-white"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="rounded-full p-2 text-[#a8a095] hover:bg-rose-500/10 hover:text-rose-300"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="rounded-3xl border border-white/10 bg-[#101014] p-6 lg:col-span-4">
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#c5a059]">
                Order Summary
              </p>

              <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Privilege code (AURELIA10)"
                  className="flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#c5a059]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#c5a059]/40 bg-[#c5a059]/15 px-3 py-2 text-xs uppercase tracking-[0.15em] text-[#e2c285]"
                >
                  <Tag className="h-3.5 w-3.5" /> Apply
                </button>
              </form>
              {couponMsg && <p className="mt-2 text-xs text-[#a8a095]">{couponMsg}</p>}
              {appliedCoupon && (
                <div className="mt-2 flex items-center justify-between text-xs text-emerald-300">
                  <span>Active: {appliedCoupon.code}</span>
                  <button type="button" onClick={removeCoupon} className="underline">
                    Remove
                  </button>
                </div>
              )}

              <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4 text-sm text-[#d5cdc0]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-300">
                    <span>Privilege Discount</span>
                    <span>-₹{Math.round(discountAmount).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated GST (12%)</span>
                  <span>₹{Math.round(taxAmount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>White-Glove Delivery</span>
                  <span>{deliveryFee === 0 ? 'Complimentary' : `₹${deliveryFee}`}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 font-serif text-xl text-white">
                  <span>Estimated Total</span>
                  <span className="text-[#e2c285]">
                    ₹{Math.round(grandTotal).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#c5a059] py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#d8b46d]"
              >
                Proceed to Sandbox Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}

