import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

const RESTAURANT_TABLES = [
  { code: 'T1', label: 'Window Table 01', area: 'Indoor Window', capacity: 2 },
  { code: 'T2', label: 'Window Table 02', area: 'Indoor Window', capacity: 2 },
  { code: 'T3', label: 'Atrium Table 03', area: 'Central Lounge', capacity: 4 },
  { code: 'T4', label: 'Atrium Table 04', area: 'Central Lounge', capacity: 4 },
  { code: 'T5', label: 'Terrace Table 05', area: 'Sky Terrace', capacity: 4 },
  { code: 'T6', label: 'Terrace Table 06', area: 'Sky Terrace', capacity: 6 },
  { code: 'S1', label: 'Private Salon Suite', area: 'Private Salon', capacity: 8 },
]

export async function GET(req: NextRequest) {
  const restaurantId = req.nextUrl.searchParams.get('restaurantId') || ''
  const date = req.nextUrl.searchParams.get('date') || ''
  const timeSlot = req.nextUrl.searchParams.get('timeSlot') || ''

  if (!restaurantId || !date || !timeSlot) {
    return NextResponse.json({ tables: RESTAURANT_TABLES, bookedTableCodes: [] })
  }

  const existing = await prisma.tableReservation.findMany({
    where: {
      restaurantId,
      date,
      timeSlot,
      status: 'CONFIRMED',
    },
    select: { tableCode: true },
  })

  return NextResponse.json({
    tables: RESTAURANT_TABLES,
    bookedTableCodes: existing.map((e) => e.tableCode),
  })
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    const body = await req.json()

    const restaurantId = String(body.restaurantId || '').trim()
    const restaurantName = String(body.restaurantName || '').trim()
    const tableCode = String(body.tableCode || '').trim()
    const date = String(body.date || '').trim()
    const timeSlot = String(body.timeSlot || '').trim()
    const guestCount = Number(body.guestCount || 2)
    const customerName = String(body.customerName || session?.name || '').trim()
    const customerPhone = body.customerPhone ? String(body.customerPhone).trim() : null
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : (session?.email || null)
    const specialRequests = body.specialRequests ? String(body.specialRequests).trim() : null
    // Standard table reservations are free by default (₹0) unless an explicit tasting deposit is chosen
    const packagePrice = Number(body.packagePrice || 0)

    if (!restaurantId || !restaurantName || !tableCode || !date || !timeSlot || !customerName) {
      return NextResponse.json({ error: 'All required reservation fields must be completed.' }, { status: 400 })
    }

    const tableSpec = RESTAURANT_TABLES.find((t) => t.code === tableCode)
    if (!tableSpec) {
      return NextResponse.json({ error: 'Invalid table selection.' }, { status: 400 })
    }
    if (guestCount < 1 || guestCount > tableSpec.capacity) {
      return NextResponse.json(
        { error: `Table ${tableCode} supports up to ${tableSpec.capacity} guests.` },
        { status: 400 }
      )
    }

    const bookingCode = `DIN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`

    const reservation = await prisma.$transaction(async (tx) => {
      const conflict = await tx.tableReservation.findFirst({
        where: {
          restaurantId,
          tableCode,
          date,
          timeSlot,
          status: 'CONFIRMED',
        },
      })
      if (conflict) {
        throw new Error(`Table ${tableCode} is already reserved for ${date} at ${timeSlot}. Please choose another table or time.`)
      }

      return tx.tableReservation.create({
        data: {
          bookingCode,
          restaurantId,
          restaurantName,
          tableCode,
          seatingArea: tableSpec.area,
          capacity: tableSpec.capacity,
          date,
          timeSlot,
          guestCount,
          customerName,
          customerPhone,
          customerEmail,
          userId: session?.userId || null,
          specialRequests,
          packagePrice: Math.max(0, packagePrice),
          status: 'CONFIRMED',
        },
      })
    })

    return NextResponse.json({ success: true, reservation })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to confirm reservation.' },
      { status: 409 }
    )
  }
}

