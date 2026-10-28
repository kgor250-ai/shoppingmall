'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Product } from '@/data/types'

export interface CartItem {
  product: Product
  quantity: number
  selectedSize?: string
}

export interface AppliedCoupon {
  code: string
  discountPercent: number
  maxDiscount?: number
}

interface CartContextType {
  items: CartItem[]
  totalCount: number
  subtotal: number
  discountAmount: number
  taxAmount: number
  deliveryFee: number
  grandTotal: number
  isCartOpen: boolean
  appliedCoupon: AppliedCoupon | null
  setIsCartOpen: (open: boolean) => void
  addToCart: (product: Product, quantity?: number, selectedSize?: string) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  applyCoupon: (code: string) => { success: boolean; message: string }
  removeCoupon: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const VALID_COUPONS: Record<string, { percent: number; max?: number }> = {
  AURELIA10: { percent: 10, max: 5000 },
  LUXURY20: { percent: 20, max: 10000 },
  VIP50: { percent: 50, max: 25000 },
  SAVE15: { percent: 15, max: 7500 },
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  // Load cart from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('aurelia_cart')
      if (saved) {
        setItems(JSON.parse(saved))
      }
      const savedCoupon = localStorage.getItem('aurelia_coupon')
      if (savedCoupon) {
        setAppliedCoupon(JSON.parse(savedCoupon))
      }
    } catch {
      // Ignore storage errors
    }
    setIsHydrated(true)
  }, [])

  // Persist cart to localStorage
  useEffect(() => {
    if (!isHydrated) return
    try {
      localStorage.setItem('aurelia_cart', JSON.stringify(items))
      if (appliedCoupon) {
        localStorage.setItem('aurelia_coupon', JSON.stringify(appliedCoupon))
      } else {
        localStorage.removeItem('aurelia_coupon')
      }
    } catch {
      // Ignore storage errors
    }
  }, [items, appliedCoupon, isHydrated])

  const addToCart = (product: Product, quantity = 1, selectedSize?: string) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id)
      if (existingIndex > -1) {
        const next = [...prev]
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        }
        return next
      } else {
        return [...prev, { product, quantity, selectedSize }]
      }
    })
  }

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    )
  }

  const clearCart = () => {
    setItems([])
    setAppliedCoupon(null)
  }

  const applyCoupon = (code: string) => {
    const cleanCode = code.trim().toUpperCase()
    const found = VALID_COUPONS[cleanCode]
    if (found) {
      const coupon: AppliedCoupon = {
        code: cleanCode,
        discountPercent: found.percent,
        maxDiscount: found.max,
      }
      setAppliedCoupon(coupon)
      return { success: true, message: `Coupon ${cleanCode} applied! (${found.percent}% OFF)` }
    }
    return { success: false, message: 'Invalid coupon code. Try AURELIA10 or LUXURY20.' }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
  }

  // Calculations
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + (item.product.price || 0) * item.quantity, 0)

  let discountAmount = 0
  if (appliedCoupon) {
    const rawDiscount = (subtotal * appliedCoupon.discountPercent) / 100
    discountAmount = appliedCoupon.maxDiscount
      ? Math.min(rawDiscount, appliedCoupon.maxDiscount)
      : rawDiscount
  }

  // Tax calculation (5% GST included or added)
  const taxAmount = Math.round(subtotal * 0.05)
  // Delivery fee: Free if order > 2000 or cart empty
  const deliveryFee = subtotal === 0 || subtotal >= 2000 ? 0 : 150
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee)

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        discountAmount,
        taxAmount,
        deliveryFee,
        grandTotal,
        isCartOpen,
        appliedCoupon,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
