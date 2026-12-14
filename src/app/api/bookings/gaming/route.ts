import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

const GAMING_ACTIVITIES = [
  { id: 'nexus-f1-sim', name: 'F1 Carbon Motion Simulator', pricePerPerson: 650, durationMinutes: 30, maxCapacity: 4 },
  { id: 'nexus-vr-pod', name: 'Full-Motion VR Immersion Pod', pricePerPerson: 800, durationMinutes: 45, maxCapacity: 6 },
  { id: 'nexus-bowling', name: 'Boutique Neon Bowling Lane', pricePerPerson: 550, durationMinutes: 60, maxCapacity: 6 },
  { id: 'wonderland-play', name: 'Wonderland Kids Soft-Play Pass', pricePerPerson: 750, durationMinutes: 90, maxCapacity: 12 },
]

export async function GET(req: NextRequest) {
  const activityId = req.nextUrl.searchParams.get('activityId') || ''
  const date = req.nextUrl.searchParams.get('date') || ''
  const timeSlot = req.nextUrl.searchParams.get('timeSlot') || ''

  if (!activityId || !date || !timeSlot) {
    return NextResponse.json({ activities: GAMING_ACTIVITIES, bookedParticipants: 0 })
  }

  const agg = await prisma.gamingReservation.aggregate({
    where: { activityId, date, timeSlot, status: 'CONFIRMED' },
    _sum: { participants: true },
  })

  return NextResponse.json({
    activities: GAMING_ACTIVITIES,
    bookedParticipants: agg._sum.participants || 0,
  })
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    const body = await req.json()
    const activityId = String(body.activityId || '').trim()
    const date = String(body.date || '').trim()
    const timeSlot = String(body.timeSlot || '').trim()
    const participants = Number(body.participants || 1)
    const customerName = String(body.customerName || session?.name || '').trim()
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : (session?.email || null)

    const act = GAMING_ACTIVITIES.find((a) => a.id === activityId)
    if (!act || !date || !timeSlot || !customerName || participants < 1) {
      return NextResponse.json({ error: 'Please complete all gaming reservation fields.' }, { status: 400 })
    }

    const totalAmount = act.pricePerPerson * participants
    const bookingCode = `GAM-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`

    const reservation = await prisma.$transaction(async (tx) => {
      const agg = await tx.gamingReservation.aggregate({
        where: { activityId, date, timeSlot, status: 'CONFIRMED' },
        _sum: { participants: true },
      })
      const currentUsed = agg._sum.participants || 0
      if (currentUsed + participants > act.maxCapacity) {
        throw new Error(
          `Only ${Math.max(0, act.maxCapacity - currentUsed)} slots remain for ${act.name} at ${timeSlot}.`
        )
      }

      return tx.gamingReservation.create({
        data: {
          bookingCode,
          activityId: act.id,
          activityName: act.name,
          date,
          timeSlot,
          participants,
          durationMinutes: act.durationMinutes,
          totalAmount,
          customerName,
          customerEmail,
          userId: session?.userId || null,
          status: 'CONFIRMED',
        },
      })
    })

    return NextResponse.json({ success: true, reservation })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to reserve slot.' },
      { status: 409 }
    )
  }
}

