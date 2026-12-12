import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { notifyDisputeFiled } from '@/lib/notifications'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { reason, evidence, reportedById } = body

    if (!reason || !reportedById) {
      return NextResponse.json(
        { error: 'Missing required fields: reason, reportedById' },
        { status: 400 }
      )
    }

    const incident = await prisma.incident.findUnique({
      where: { id: params.id },
      include: { department: true },
    })

    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 })
    }

    if (incident.status !== 'RESOLVED') {
      return NextResponse.json(
        { error: 'Can only dispute incidents marked as RESOLVED' },
        { status: 400 }
      )
    }

    // Check if this user already filed a dispute for this incident
    const existingDispute = await prisma.dispute.findFirst({
      where: { incidentId: params.id, reportedById, status: 'PENDING' },
    })

    if (existingDispute) {
      return NextResponse.json(
        { error: 'You have already filed a dispute for this incident' },
        { status: 409 }
      )
    }

    // Create dispute record
    const dispute = await prisma.dispute.create({
      data: {
        incidentId: params.id,
        reportedById,
        reason,
        evidence: evidence ?? [],
        status: 'PENDING',
      },
    })

    // Set incident back to DISPUTED — this re-opens it for officer review
    await prisma.incident.update({
      where: { id: params.id },
      data: { status: 'DISPUTED', updatedAt: new Date() },
    })

    // Audit log
    await prisma.auditLog.create({
      data: {
        incidentId: params.id,
        action: 'DISPUTE_FILED',
        actorId: reportedById,
        actorRole: 'CITIZEN',
        metadata: {
          reason,
          evidenceCount: (evidence ?? []).length,
          disputeId: dispute.id,
        },
      },
    })

    // Notify officer
    if (incident.department?.contactEmail) {
      await notifyDisputeFiled(incident.department.contactEmail, params.id, reason)
    }

    return NextResponse.json({ success: true, dispute, message: 'Dispute filed successfully. An officer will review within 48 hours.' })
  } catch (error) {
    console.error('Dispute filing error:', error)
    return NextResponse.json({ error: 'Failed to file dispute' }, { status: 500 })
  }
}
