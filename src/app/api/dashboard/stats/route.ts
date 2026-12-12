import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { startOfMonth } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const monthStart = startOfMonth(new Date())

    const [
      totalIncidents,
      resolvedThisMonth,
      openIncidents,
      disputedIncidents,
      incidentsByCategory,
      incidentsByStatus,
      topIncidents,
    ] = await Promise.all([
      prisma.incident.count(),
      prisma.incident.count({
        where: { status: { in: ['RESOLVED', 'CLOSED'] }, resolvedAt: { gte: monthStart } },
      }),
      prisma.incident.count({ where: { status: 'OPEN' } }),
      prisma.incident.count({ where: { status: 'DISPUTED' } }),
      prisma.incident.groupBy({ by: ['category'], _count: { id: true }, orderBy: { _count: { id: 'desc' } } }),
      prisma.incident.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.incident.findMany({
        where: { status: { in: ['OPEN', 'IN_PROGRESS', 'DISPUTED'] } },
        orderBy: { reportCount: 'desc' },
        take: 5,
        select: { id: true, title: true, category: true, severity: true, reportCount: true, address: true, status: true },
      }),
    ])

    const resolvedWithTime = await prisma.incident.findMany({
      where: { resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true },
      take: 100,
    })

    const avgResolutionMs = resolvedWithTime.length > 0
      ? resolvedWithTime.reduce((sum, i) => sum + (i.resolvedAt!.getTime() - i.createdAt.getTime()), 0) / resolvedWithTime.length
      : 0

    return NextResponse.json({
      totalIncidents,
      resolvedThisMonth,
      openIncidents,
      disputedIncidents,
      avgResolutionDays: Math.round(avgResolutionMs / (1000 * 60 * 60 * 24)),
      disputeRate: totalIncidents > 0 ? Math.round((disputedIncidents / totalIncidents) * 100) : 0,
      incidentsByCategory: incidentsByCategory.map((c) => ({ category: c.category, count: c._count.id })),
      incidentsByStatus: incidentsByStatus.map((s) => ({ status: s.status, count: s._count.id })),
      topIncidents,
    })
  } catch (error) {
    console.error('Stats error:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
