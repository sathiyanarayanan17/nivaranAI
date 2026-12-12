import { NextRequest, NextResponse } from 'next/server'
import { generateOfficerBriefing } from '@/lib/ai/agent'
import { prisma } from '@/lib/db'

/**
 * GET /api/incidents/[id]/briefing
 *
 * Returns an AI-generated officer briefing for the incident.
 * Summarises all reports, suggests action, notes language of reporters.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check cache: if briefing generated in last 10 mins, return cached version
    const cached = await prisma.auditLog.findFirst({
      where: {
        incidentId: params.id,
        action: 'BRIEFING_GENERATED',
        createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) },
      },
      orderBy: { createdAt: 'desc' },
    })

    if (cached && cached.metadata && typeof cached.metadata === 'object') {
      const meta = cached.metadata as { briefing?: string }
      if (meta.briefing) {
        return NextResponse.json({ briefing: meta.briefing, cached: true })
      }
    }

    const briefing = await generateOfficerBriefing(params.id)

    // Cache in audit log
    await prisma.auditLog.create({
      data: {
        incidentId: params.id,
        action: 'BRIEFING_GENERATED',
        metadata: { briefing },
      },
    })

    return NextResponse.json({ briefing, cached: false })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate briefing' }, { status: 500 })
  }
}
