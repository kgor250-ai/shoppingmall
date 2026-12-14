'use client'

import React from 'react'
import { CartProvider } from '@/context/CartContext'

export function AureliaProviders({ children }: { children: React.ReactNode }) {
  return <CartProvider>{children}</CartProvider>
}

