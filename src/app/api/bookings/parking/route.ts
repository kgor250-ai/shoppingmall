import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

const SPACES_BY_TYPE: Record<string, { floorCode: string; spaces: string[]; hourlyRate: number }> = {
  PARKING: {
    floorCode: 'P1',
    spaces: ['P1-A01', 'P1-A02', 'P1-A03', 'P1-A04', 'P1-EV01', 'P1-EV02', 'P1-EV03', 'P1-EV04'],
    hourlyRate: 120,
  },
  VALET: {
    floorCode: 'P1',
    spaces: ['VALET-01', 'VALET-02', 'VALET-03', 'VALET-04', 'VALET-05', 'VALET-06'],
    hourlyRate: 250,
  },
  LUGGAGE: {
    floorCode: 'P2',
    spaces: ['LOCKER-S1', 'LOCKER-S2', 'LOCKER-M1', 'LOCKER-M2', 'LOCKER-L1', 'LOCKER-L2'],
    hourlyRate: 100,
  },
}

function maskVehiclePlate(raw: string): string {
  const clean = raw.trim().toUpperCase()
  if (clean.length <= 4) return clean
  return '•••• ' + clean.slice(-4)
}

export async function GET(req: NextRequest) {
  const serviceType = (req.nextUrl.searchParams.get('serviceType') || 'PARKING').toUpperCase()
  const startDate = req.nextUrl.searchParams.get('startDate') || new Date().toISOString().split('T')[0]
  const config = SPACES_BY_TYPE[serviceType] || SPACES_BY_TYPE.PARKING

  // Only return anonymous occupied space codes—NEVER expose other customers' vehicle plates or names
  const occupied = await prisma.parkingReservation.findMany({
    where: {
      serviceType,
      startDate,
      status: 'CONFIRMED',
    },
    select: { spaceCode: true },
  })

  return NextResponse.json({
    floorCode: config.floorCode,
    spaces: config.spaces,
    hourlyRate: config.hourlyRate,
    occupiedSpaces: occupied.map((o) => o.spaceCode),
  })
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    const body = await req.json()
    const serviceType = String(body.serviceType || 'PARKING').toUpperCase()
    const config = SPACES_BY_TYPE[serviceType]
    if (!config) {
      return NextResponse.json({ error: 'Invalid service type.' }, { status: 400 })
    }

    const spaceCode = String(body.spaceCode || '').trim()
    const startDate = String(body.startDate || '').trim()
    const durationHours = Math.max(1, Math.min(48, Number(body.durationHours || 2)))
    const customerName = String(body.customerName || session?.name || '').trim()
    const vehicleType = body.vehicleType ? String(body.vehicleType).trim() : null
    const vehiclePlateRaw = body.vehicleNumber ? String(body.vehicleNumber).trim() : ''
    const luggageSize = body.luggageSize ? String(body.luggageSize).trim() : null
    const luggageCount = body.luggageCount ? Number(body.luggageCount) : null

    if (!config.spaces.includes(spaceCode) || !startDate || !customerName) {
      return NextResponse.json({ error: 'Please select a valid bay/locker, date, and name.' }, { status: 400 })
    }
    if ((serviceType === 'PARKING' || serviceType === 'VALET') && !vehiclePlateRaw) {
      return NextResponse.json({ error: 'Vehicle registration number is required for parking/valet.' }, { status: 400 })
    }

    const totalAmount =
      serviceType === 'LUGGAGE'
        ? config.hourlyRate * durationHours * Math.max(1, luggageCount || 1)
        : config.hourlyRate * durationHours

    const bookingCode = `PRK-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`

    const reservation = await prisma.$transaction(async (tx) => {
      const existing = await tx.parkingReservation.findFirst({
        where: {
          floorCode: config.floorCode,
          spaceCode,
          startDate,
          serviceType,
          status: 'CONFIRMED',
        },
      })
      if (existing) {
        throw new Error(`${spaceCode} is already reserved for ${startDate}. Please select another slot.`)
      }

      return tx.parkingReservation.create({
        data: {
          bookingCode,
          serviceType,
          floorCode: config.floorCode,
          spaceCode,
          vehicleType,
          vehicleNumberMasked: vehiclePlateRaw ? maskVehiclePlate(vehiclePlateRaw) : null,
          luggageSize,
          luggageCount,
          startDate,
          durationHours,
          totalAmount,
          customerName,
          userId: session?.userId || null,
          status: 'CONFIRMED',
        },
      })
    })

    return NextResponse.json({ success: true, reservation })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to confirm booking.' },
      { status: 409 }
    )
  }
}

