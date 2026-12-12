import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getIncidentsInBounds } from '@/lib/ai/clustering'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const lat = searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : null
    const lng = searchParams.get('lng') ? parseFloat(searchParams.get('lng')!) : null
    const radius = parseFloat(searchParams.get('radius') ?? '5') // km
    const category = searchParams.get('category')
    const status = searchParams.get('status')
    const city = searchParams.get('city')

    // Bounding box query for map view
    const swLat = searchParams.get('swLat')
    const swLng = searchParams.get('swLng')
    const neLat = searchParams.get('neLat')
    const neLng = searchParams.get('neLng')

    if (swLat && swLng && neLat && neLng) {
      const incidents = await getIncidentsInBounds(
        parseFloat(swLat),
        parseFloat(swLng),
        parseFloat(neLat),
        parseFloat(neLng)
      )
      return NextResponse.json({ incidents })
    }

    // General query with filters
    const where: Record<string, unknown> = {}

    if (category) where.category = category
    if (status) where.status = status
    if (city) where.city = { contains: city, mode: 'insensitive' }

    if (lat && lng) {
      const radiusMeters = radius * 1000
      const latDelta = radiusMeters / 111000
      const lngDelta = radiusMeters / (111000 * Math.cos((lat * Math.PI) / 180))
      where.lat = { gte: lat - latDelta, lte: lat + latDelta }
      where.lng = { gte: lng - lngDelta, lte: lng + lngDelta }
    }

    const incidents = await prisma.incident.findMany({
      where,
      include: {
        department: { select: { name: true, code: true } },
        _count: { select: { reports: true, disputes: true } },
      },
      orderBy: [{ reportCount: 'desc' }, { createdAt: 'desc' }],
      take: 100,
    })

    return NextResponse.json({ incidents, total: incidents.length })
  } catch (error) {
    console.error('Get incidents error:', error)
    return NextResponse.json({ error: 'Failed to fetch incidents' }, { status: 500 })
  }
}
