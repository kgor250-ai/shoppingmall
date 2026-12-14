'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useCart } from '@/context/CartContext'
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Tag,
  CheckCircle2,
  CreditCard,
  Truck,
  Building,
  Smartphone,
  Wallet,
  Sparkles,
  Clock,
} from 'lucide-react'

export function CartCheckoutModal() {
  const {
    items,
    totalCount,
    subtotal,
    discountAmount,
    deliveryFee,
    grandTotal,
    isCartOpen,
    appliedCoupon,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart()

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart')
  const [couponInput, setCouponInput] = useState('')
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null)

  // Checkout Form States
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [pinCode, setPinCode] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'wallet' | 'cod'>('upi')
  const [isProcessing, setIsProcessing] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [placedOrderSummary, setPlacedOrderSummary] = useState<any>(null)

  if (!isCartOpen) return null

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    if (!couponInput.trim()) return
    const res = applyCoupon(couponInput)
    setCouponMessage({ text: res.message, isError: !res.success })
    if (res.success) {
      setCouponInput('')
    }
  }

  const handleQuickCoupon = (code: string) => {
    const res = applyCoupon(code)
    setCouponMessage({ text: res.message, isError: !res.success })
  }

  const handlePlaceOrder = async () => {
    setCheckoutError('')
    setIsProcessing(true)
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
          customerName: fullName,
          customerPhone: phone,
          deliveryMethod,
          shippingAddress:
            deliveryMethod === 'delivery'
              ? `${address}${pinCode ? `, PIN ${pinCode}` : ''}`.trim()
              : 'In-Mall Concierge Pickup',
          paymentMethod: `SANDBOX_${paymentMethod.toUpperCase()}`,
          couponCode: appliedCoupon?.code || '',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setCheckoutError(data.error || 'Checkout validation failed.')
        setIsProcessing(false)
        return
      }
      setPlacedOrderSummary({
        orderId: data.order.orderNumber,
        date: new Date(data.order.createdAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        items: [...items],
        total: data.order.total,
        deliveryMethod,
        customerName: data.order.customerName,
      })
      clearCart()
      setStep('success')
    } catch {
      setCheckoutError('Unable to reach server checkout validation.')
    }
    setIsProcessing(false)
  }

  const handleClose = () => {
    setIsCartOpen(false)
    if (step === 'success') {
      setStep('cart')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg h-full bg-[#0d0c13] border-l border-[#c5a059]/30 shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 md:p-6 border-b border-white/10 flex items-center justify-between bg-[#111019]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 flex items-center justify-center text-[#c5a059]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg md:text-xl text-[#fbf8f3] font-normal tracking-wide">
                {step === 'cart' && 'Luxury Shopping Bag'}
                {step === 'checkout' && 'VIP Checkout'}
                {step === 'success' && 'Order Confirmed'}
              </h2>
              <p className="text-[11px] text-[#e8e2d8]/60 font-sans tracking-wider">
                {step === 'cart' && `${totalCount} item${totalCount === 1 ? '' : 's'} curated`}
                {step === 'checkout' && 'Secure Concierge Fulfilment'}
                {step === 'success' && 'Aurelia Flagship Experience'}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-full text-[#e8e2d8]/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body: STEP 1 - CART */}
        {step === 'cart' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 md:p-6 space-y-6">
            {items.length === 0 ? (
              <div className="text-center py-24 space-y-4">
                <div className="h-20 w-20 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center mx-auto text-[#c5a059]/40">
                  <ShoppingBag className="h-10 w-10 stroke-[1.2]" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-[#fbf8f3]">Your Bag is Empty</h3>
                  <p className="text-xs text-[#e8e2d8]/60 mt-1 max-w-xs mx-auto font-sans font-light">
                    Explore our 150+ verified catalog products and discover timeless luxury from flagship boutiques.
                  </p>
                </div>
                <button
                  onClick={() => {
                    handleClose()
                    window.location.hash = '#products'
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#c5a059] text-[#0a0a0c] font-sans font-semibold text-xs tracking-[0.2em] uppercase hover:bg-[#d8b46e] transition-all"
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              <>
                {/* Item List */}
                <div className="space-y-4">
                  {items.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-[#c5a059]/30 transition-all flex gap-4"
                    >
                      {/* Product Thumbnail */}
                      <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-[#161420] flex-shrink-0 border border-white/10">
                        <Image
                          src={product.image || '/aurelia/atelier.jpg'}
                          alt={product.name}
                          fill
                          className="object-cover"
                          onError={(e) => {
                            e.currentTarget.src = '/aurelia/atelier.jpg'
                          }}
                        />
                      </div>

                      {/* Info & Quantity */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-sans uppercase tracking-widest text-[#c5a059]">
                              {product.store}
                            </span>
                            <button
                              onClick={() => removeFromCart(product.id)}
                              className="text-white/40 hover:text-rose-400 transition-colors p-1"
                              title="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <h4 className="font-serif text-sm text-[#fbf8f3] line-clamp-1 mt-0.5">
                            {product.name}
                          </h4>
                          <span className="text-[10px] text-[#e8e2d8]/50 font-sans block">
                            {product.floor.split('·')[0]}
                          </span>
                        </div>

                        {/* Price & Quantity Controls */}
                        <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/5">
                          <span className="font-serif text-sm text-[#fbf8f3] font-medium">
                            ₹{(product.price * quantity).toLocaleString('en-IN')}
                          </span>

                          <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-full px-2 py-0.5">
                            <button
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              className="text-white/70 hover:text-white p-0.5 transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-xs font-mono px-2 text-[#fbf8f3] font-bold">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              className="text-white/70 hover:text-white p-0.5 transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon Code Input */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-sans text-[#c5a059]">
                    <span className="flex items-center gap-1.5 font-medium tracking-wide">
                      <Tag className="h-3.5 w-3.5" />
                      Promo / Privilege Code
                    </span>
                    {appliedCoupon && (
                      <button
                        onClick={removeCoupon}
                        className="text-[10px] text-rose-400 hover:underline uppercase tracking-wider"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 font-sans">
                      <span>Code <strong>{appliedCoupon.code}</strong> Applied ({appliedCoupon.discountPercent}% OFF)</span>
                      <span className="font-bold">-₹{discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter code (e.g. AURELIA10)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-[#fbf8f3] placeholder-[#e8e2d8]/40 focus:outline-none focus:border-[#c5a059] uppercase font-mono"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-[#c5a059] hover:text-[#0a0a0c] text-xs font-sans font-semibold tracking-wider text-[#fbf8f3] transition-colors"
                      >
                        Apply
                      </button>
                    </form>
                  )}

                  {couponMessage && (
                    <p
                      className={`text-[11px] font-sans ${
                        couponMessage.isError ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {couponMessage.text}
                    </p>
                  )}

                  {/* Quick Coupon Chips */}
                  {!appliedCoupon && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-[#e8e2d8]/40">Try:</span>
                      {['AURELIA10', 'LUXURY20', 'VIP50'].map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => handleQuickCoupon(code)}
                          className="px-2 py-0.5 rounded-md bg-white/[0.04] hover:bg-[#c5a059]/20 text-[10px] font-mono text-[#e6ca85] border border-white/5"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pricing Summary */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5 text-xs font-sans">
                  <div className="flex justify-between text-[#e8e2d8]/70">
                    <span>Subtotal</span>
                    <span className="font-mono">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Privilege Discount</span>
                      <span className="font-mono">-₹{discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#e8e2d8]/70">
                    <span>VIP Concierge Delivery</span>
                    <span>
                      {deliveryFee === 0 ? (
                        <span className="text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
                          Complimentary (Free)
                        </span>
                      ) : (
                        <span className="font-mono">₹{deliveryFee}</span>
                      )}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex justify-between items-baseline text-base font-serif text-[#fbf8f3]">
                    <span>Total Amount</span>
                    <span className="text-xl text-[#c5a059] font-medium font-sans">
                      ₹{grandTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Modal Body: STEP 2 - CHECKOUT */}
        {step === 'checkout' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 md:p-6 space-y-6">
            {/* Fulfilment Mode Toggle */}
            <div className="space-y-2">
              <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#c5a059] block">
                1. Delivery Preference
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                    deliveryMethod === 'delivery'
                      ? 'border-[#c5a059] bg-[#c5a059]/10 text-white'
                      : 'border-white/10 bg-white/[0.02] text-[#e8e2d8]/70 hover:border-white/20'
                  }`}
                >
                  <Truck className="h-5 w-5 text-[#c5a059]" />
                  <span className="text-xs font-semibold">VIP Home Delivery</span>
                  <span className="text-[10px] text-[#e8e2d8]/50">Express within 60 mins</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#c5a059] bg-[#c5a059]/10 text-white'
                      : 'border-white/10 bg-white/[0.02] text-[#e8e2d8]/70 hover:border-white/20'
                  }`}
                >
                  <Building className="h-5 w-5 text-[#c5a059]" />
                  <span className="text-xs font-semibold">Boutique Valet Pickup</span>
                  <span className="text-[10px] text-[#e8e2d8]/50">Ready at Grand Lobby</span>
                </button>
              </div>
            </div>

            {/* Customer Details */}
            <div className="space-y-3">
              <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#c5a059] block">
                2. Contact & Address
              </span>
              <div className="space-y-2.5 text-xs font-sans">
                <div>
                  <label className="text-[10px] text-[#e8e2d8]/60 uppercase tracking-wider block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-[#fbf8f3] focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#e8e2d8]/60 uppercase tracking-wider block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-[#fbf8f3] focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                {deliveryMethod === 'delivery' && (
                  <>
                    <div>
                      <label className="text-[10px] text-[#e8e2d8]/60 uppercase tracking-wider block mb-1">
                        Delivery Address
                      </label>
                      <textarea
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-[#fbf8f3] focus:outline-none focus:border-[#c5a059] resize-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#e8e2d8]/60 uppercase tracking-wider block mb-1">
                        Postal PIN Code
                      </label>
                      <input
                        type="text"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-[#fbf8f3] focus:outline-none focus:border-[#c5a059]"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Payment Options */}
            <div className="space-y-3">
              <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#c5a059] block">
                3. Payment Method
              </span>
              <div className="space-y-2">
                {[
                  { id: 'upi', label: 'UPI / Instant QR', icon: Smartphone, desc: 'Google Pay, PhonePe, Paytm' },
                  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, MasterCard, Amex' },
                  { id: 'wallet', label: 'Aurelia Digital Wallet', icon: Wallet, desc: 'Sandbox balance checkout' },
                  { id: 'cod', label: 'Pay on Delivery / Pickup', icon: ShieldCheck, desc: 'Cash, Card or QR at doorstep' },
                ].map((pm) => {
                  const Icon = pm.icon
                  const isSelected = paymentMethod === pm.id
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as any)}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#c5a059] bg-[#c5a059]/10 text-white'
                          : 'border-white/5 bg-white/[0.02] text-[#e8e2d8]/70 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-[#c5a059]" />
                        <div>
                          <div className="text-xs font-medium text-[#fbf8f3]">{pm.label}</div>
                          <div className="text-[10px] text-[#e8e2d8]/50">{pm.desc}</div>
                        </div>
                      </div>
                      <div
                        className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-[#c5a059] bg-[#c5a059]' : 'border-white/20'
                        }`}
                      >
                        {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-[#0a0a0c]" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Modal Body: STEP 3 - SUCCESS */}
        {step === 'success' && placedOrderSummary && (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 space-y-6 text-center">
            <div className="relative mx-auto h-20 w-20 rounded-full bg-gradient-to-tr from-[#9a7837] via-[#c5a059] to-[#f3e7cf] flex items-center justify-center shadow-[0_0_30px_rgba(197,160,89,0.5)]">
              <CheckCircle2 className="h-10 w-10 text-[#0a0a0c]" />
            </div>

            <div>
              <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#c5a059] block mb-1">
                Order Confirmed
              </span>
              <h3 className="font-serif text-2xl md:text-3xl text-[#fbf8f3] font-light">
                Thank You, {placedOrderSummary.customerName}!
              </h3>
              <p className="text-xs text-[#e8e2d8]/60 mt-1.5 font-sans">
                Your luxury request has been prioritized by Aurelia Boutique Concierge.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-[#c5a059]/30 text-left space-y-3 font-sans text-xs">
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-[11px] text-[#e8e2d8]/60 uppercase tracking-wider">Order ID</span>
                <span className="font-mono text-sm text-[#e6ca85] font-bold">
                  #{placedOrderSummary.orderId}
                </span>
              </div>

              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[#e8e2d8]/60">Date & Time</span>
                <span className="text-[#fbf8f3]">{placedOrderSummary.date}</span>
              </div>

              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[#e8e2d8]/60">Fulfilment</span>
                <span className="text-[#c5a059] font-medium capitalize">
                  {placedOrderSummary.deliveryMethod === 'delivery'
                    ? 'VIP Home Express'
                    : 'Grand Lobby Pickup'}
                </span>
              </div>

              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[#e8e2d8]/60">Payment Status</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Verified & Paid
                </span>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-between items-center text-sm font-serif">
                <span>Total Paid</span>
                <span className="text-lg text-[#c5a059] font-sans font-bold">
                  ₹{placedOrderSummary.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#c5a059]/10 border border-[#c5a059]/20 flex items-center gap-3 text-left">
              <Clock className="h-5 w-5 text-[#c5a059] flex-shrink-0" />
              <div className="text-[11px] text-[#e8e2d8]/80 font-sans">
                <strong>Estimated Time:</strong> Your items are currently being hand-packaged with signature Aurelia gift wrapping. Expected within 45–60 minutes.
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer Controls */}
        <div className="p-5 md:p-6 border-t border-white/10 bg-[#111019] space-y-3">
          {step === 'cart' && items.length > 0 && (
            <div className="space-y-2">
              <button
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#9a7837] text-[#0a0a0c] text-xs font-sans uppercase tracking-[0.22em] font-bold hover:shadow-[0_0_25px_rgba(197,160,89,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to VIP Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-[#e8e2d8]/50 font-sans">
                <ShieldCheck className="h-3.5 w-3.5 text-[#c5a059]" />
                <span>100% Authentic Maison Guarantee · Complimentary Returns</span>
              </div>
            </div>
          )}

          {step === 'checkout' && (
            <div className="space-y-2">
              {checkoutError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300">
                  {checkoutError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-full border border-white/10 hover:border-white/20 text-xs font-sans text-white/70 hover:text-white transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handlePlaceOrder}
                  className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#9a7837] text-[#0a0a0c] text-xs font-sans uppercase tracking-[0.22em] font-bold hover:shadow-[0_0_25px_rgba(197,160,89,0.5)] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Confirming with Boutique...</span>
                  ) : (
                    <>
                      <span>Place Order · ₹{grandTotal.toLocaleString('en-IN')}</span>
                      <Sparkles className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="space-y-2">
              <button
                onClick={handleClose}
                className="w-full py-3.5 rounded-full bg-[#c5a059] hover:bg-[#d8b46e] text-[#0a0a0c] text-xs font-sans uppercase tracking-[0.22em] font-bold transition-all cursor-pointer"
              >
                Continue Exploring Mall
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
