import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { allProducts } from '@/data/products'
import { EDITORIAL_PRODUCTS } from '@/data/aureliaEcosystem'

const VALID_COUPONS: Record<string, { percent: number; max: number }> = {
  AURELIA10: { percent: 10, max: 5000 },
  LUXURY20: { percent: 20, max: 10000 },
  VIP50: { percent: 50, max: 25000 },
  SAVE15: { percent: 15, max: 7500 },
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    const body = await req.json()

    const rawItems: { productId: string; quantity: number; selectedSize?: string; selectedColor?: string }[] =
      Array.isArray(body.items) ? body.items : []
    const customerName = String(body.customerName || session?.name || '').trim()
    const customerPhone = String(body.customerPhone || '').trim()
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : (session?.email || null)
    const deliveryMethod = body.deliveryMethod === 'pickup' ? 'pickup' : 'delivery'
    const shippingAddress = deliveryMethod === 'delivery' ? String(body.shippingAddress || '').trim() : 'In-Mall Concierge Pickup'
    const paymentMethod = String(body.paymentMethod || 'SANDBOX_CARD').trim()
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : ''

    if (rawItems.length === 0 || !customerName || !customerPhone) {
      return NextResponse.json(
        { error: 'Cart items, customer name, and phone number are required.' },
        { status: 400 }
      )
    }
    if (deliveryMethod === 'delivery' && !shippingAddress) {
      return NextResponse.json({ error: 'Delivery address is required.' }, { status: 400 })
    }

    // Recompute authoritative prices & validate DB stock on the server
    const verifiedLineItems: {
      productId: string
      name: string
      unitPrice: number
      quantity: number
      selectedSize?: string
      selectedColor?: string
      lineTotal: number
    }[] = []

    const orderResult = await prisma.$transaction(async (tx) => {
      for (const reqItem of rawItems) {
        const qty = Math.max(1, Math.floor(Number(reqItem.quantity || 1)))

        // Check DB Product first
        const dbProd = await tx.product.findUnique({ where: { id: reqItem.productId } })
        if (dbProd) {
          if (dbProd.currentStock < qty) {
            throw new Error(`Insufficient stock for ${dbProd.name} (only ${dbProd.currentStock} available).`)
          }
          await tx.product.update({
            where: { id: dbProd.id },
            data: { currentStock: dbProd.currentStock - qty },
          })
          verifiedLineItems.push({
            productId: dbProd.id,
            name: dbProd.name,
            unitPrice: dbProd.sellingPrice,
            quantity: qty,
            selectedSize: reqItem.selectedSize,
            selectedColor: reqItem.selectedColor,
            lineTotal: dbProd.sellingPrice * qty,
          })
          continue
        }

        // Check Editorial Catalog or Verified Static Catalog
        const edProd = EDITORIAL_PRODUCTS.find((p) => p.id === reqItem.productId)
        const staticProd = allProducts.find((p) => p.id === reqItem.productId)
        const resolved = edProd
          ? { id: edProd.id, name: edProd.name, price: edProd.price }
          : staticProd
          ? { id: staticProd.id, name: staticProd.name, price: staticProd.price }
          : null

        if (!resolved) {
          throw new Error(`Product ${reqItem.productId} could not be verified.`)
        }

        verifiedLineItems.push({
          productId: resolved.id,
          name: resolved.name,
          unitPrice: resolved.price,
          quantity: qty,
          selectedSize: reqItem.selectedSize,
          selectedColor: reqItem.selectedColor,
          lineTotal: resolved.price * qty,
        })
      }

      const subtotal = verifiedLineItems.reduce((sum, i) => sum + i.lineTotal, 0)
      let discount = 0
      if (couponCode && VALID_COUPONS[couponCode]) {
        const rule = VALID_COUPONS[couponCode]
        discount = Math.min(Math.round((subtotal * rule.percent) / 100), rule.max)
      }
      const discountedSubtotal = Math.max(0, subtotal - discount)
      const tax = Math.round(discountedSubtotal * 0.12)
      const deliveryFee = deliveryMethod === 'delivery' && discountedSubtotal < 5000 ? 199 : 0
      const total = discountedSubtotal + tax + deliveryFee

      const orderNumber = `AUR-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`
      const paymentRef = `SBX-${Date.now().toString(36).toUpperCase()}`

      const order = await tx.mallOrder.create({
        data: {
          orderNumber,
          userId: session?.userId || null,
          customerName,
          customerPhone,
          customerEmail,
          deliveryMethod,
          shippingAddress,
          paymentMethod,
          paymentStatus: 'PAID_SANDBOX',
          paymentRef,
          subtotal,
          discount,
          tax,
          deliveryFee,
          total,
          itemsJson: JSON.stringify(verifiedLineItems),
        },
      })

      if (session?.userId) {
        await tx.auditLog.create({
          data: {
            userId: session.userId,
            action: 'CREATED',
            module: 'MALL_ORDER',
            recordId: order.id,
            description: `Sandbox order ${orderNumber} placed for ₹${total}`,
          },
        })
      }

      return order
    })

    return NextResponse.json({ success: true, order: orderResult, items: verifiedLineItems })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Checkout failed.' },
      { status: 400 }
    )
  }
}

