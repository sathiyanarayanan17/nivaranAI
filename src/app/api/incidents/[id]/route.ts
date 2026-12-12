import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const incident = await prisma.incident.findUnique({
      where: { id: params.id },
      include: {
        department: true,
        ward: true,
        reports: {
          include: { user: { select: { id: true, name: true, language: true } } },
          orderBy: { createdAt: 'desc' },
        },
        statusUpdates: {
          include: { actor: { select: { id: true, name: true, role: true } } },
          orderBy: { createdAt: 'desc' },
        },
        disputes: {
          include: { reportedBy: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        auditLogs: {
          include: { actor: { select: { id: true, name: true, role: true } } },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        _count: { select: { reports: true, disputes: true } },
      },
    })

    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 })
    }

    return NextResponse.json({ incident })
  } catch (error) {
    console.error('Get incident error:', error)
    return NextResponse.json({ error: 'Failed to fetch incident' }, { status: 500 })
  }
}
