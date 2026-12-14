import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      orders: [],
      tableReservations: [],
      cinemaBookings: [],
      gamingReservations: [],
      parkingReservations: [],
      savedOutfits: [],
      wishlist: [],
    })
  }

  const [
    orders,
    tableReservations,
    cinemaBookings,
    gamingReservations,
    parkingReservations,
    savedOutfits,
    wishlist,
  ] = await Promise.all([
    prisma.mallOrder.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' } }),
    prisma.tableReservation.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' } }),
    prisma.cinemaBooking.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' } }),
    prisma.gamingReservation.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' } }),
    prisma.parkingReservation.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' } }),
    prisma.savedOutfit.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' } }),
    prisma.wishlistItem.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' } }),
  ])

  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.userId,
      name: session.name || session.email,
      email: session.email,
      role: session.role,
    },
    orders,
    tableReservations,
    cinemaBookings,
    gamingReservations,
    parkingReservations,
    savedOutfits,
    wishlist,
  })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Please sign in to save items to your account.' }, { status: 401 })
  }

  const body = await req.json()
  if (body.action === 'SAVE_OUTFIT') {
    const outfit = await prisma.savedOutfit.create({
      data: {
        userId: session.userId,
        title: String(body.title || 'Custom Look'),
        modelId: String(body.modelId || ''),
        garmentsJson: JSON.stringify(body.garments || []),
        totalPrice: Number(body.totalPrice || 0),
      },
    })
    return NextResponse.json({ success: true, outfit })
  }

  if (body.action === 'TOGGLE_WISHLIST') {
    const productId = String(body.productId || '').trim()
    if (!productId) return NextResponse.json({ error: 'Missing productId' }, { status: 400 })
    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: session.userId, productId } },
    })
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } })
      return NextResponse.json({ success: true, saved: false })
    }
    await prisma.wishlistItem.create({
      data: { userId: session.userId, productId },
    })
    return NextResponse.json({ success: true, saved: true })
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
}

