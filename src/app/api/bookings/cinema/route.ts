import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { allMovies } from '@/data/cinema'

const SEAT_PRICES: Record<string, number> = {
  RECLINER: 780,
  ROYAL: 520,
  PREMIERE: 320,
}

function getSeatCategory(seatCode: string): 'RECLINER' | 'ROYAL' | 'PREMIERE' {
  const row = seatCode[0]?.toUpperCase()
  if (row === 'A') return 'RECLINER'
  if (row === 'B' || row === 'C') return 'ROYAL'
  return 'PREMIERE'
}

export async function GET(req: NextRequest) {
  const screen = req.nextUrl.searchParams.get('screen') || ''
  const showDate = req.nextUrl.searchParams.get('showDate') || ''
  const showTime = req.nextUrl.searchParams.get('showTime') || ''

  if (!screen || !showDate || !showTime) {
    return NextResponse.json({ bookedSeats: [] })
  }

  const seats = await prisma.cinemaBookedSeat.findMany({
    where: { screen, showDate, showTime },
    select: { seatCode: true },
  })

  return NextResponse.json({
    bookedSeats: seats.map((s) => s.seatCode),
  })
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    const body = await req.json()

    const movieId = String(body.movieId || '').trim()
    const showDate = String(body.showDate || '').trim()
    const showTime = String(body.showTime || '').trim()
    const seatCodes: string[] = Array.isArray(body.seatCodes)
      ? body.seatCodes.map((s: unknown) => String(s).trim().toUpperCase()).filter(Boolean)
      : []
    const customerName = String(body.customerName || session?.name || '').trim()
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : (session?.email || null)

    const movie = allMovies.find((m) => m.id === movieId)
    if (!movie) {
      return NextResponse.json({ error: 'Selected film not found.' }, { status: 400 })
    }
    if (!movie.showtimes.includes(showTime)) {
      return NextResponse.json({ error: 'Selected showtime is invalid for this film.' }, { status: 400 })
    }
    if (!showDate || seatCodes.length === 0 || seatCodes.length > 8 || !customerName) {
      return NextResponse.json({ error: 'Please select 1 to 8 seats, date, and guest name.' }, { status: 400 })
    }

    // Server-side authoritative pricing calculation
    let totalAmount = 0
    const categories = new Set<string>()
    for (const code of seatCodes) {
      const cat = getSeatCategory(code)
      categories.add(cat)
      totalAmount += SEAT_PRICES[cat]
    }
    const seatCategory = Array.from(categories).join(' / ')
    const bookingCode = `CIN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`

    const booking = await prisma.$transaction(async (tx) => {
      const existingSeats = await tx.cinemaBookedSeat.findMany({
        where: {
          screen: movie.screen,
          showDate,
          showTime,
          seatCode: { in: seatCodes },
        },
      })
      if (existingSeats.length > 0) {
        throw new Error(
          `Seats already booked: ${existingSeats.map((s) => s.seatCode).join(', ')}. Please pick other seats.`
        )
      }

      const created = await tx.cinemaBooking.create({
        data: {
          bookingCode,
          movieId: movie.id,
          movieTitle: movie.title,
          screen: movie.screen,
          showDate,
          showTime,
          seatCategory,
          seatCodes: seatCodes.join(', '),
          totalAmount,
          customerName,
          customerEmail,
          userId: session?.userId || null,
          status: 'CONFIRMED',
        },
      })

      await tx.cinemaBookedSeat.createMany({
        data: seatCodes.map((seatCode) => ({
          bookingId: created.id,
          movieId: movie.id,
          screen: movie.screen,
          showDate,
          showTime,
          seatCode,
        })),
      })

      return created
    })

    return NextResponse.json({ success: true, booking })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to book seats.' },
      { status: 409 }
    )
  }
}

