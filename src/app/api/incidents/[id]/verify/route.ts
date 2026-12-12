import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { VERIFICATIONS_TO_CLOSE } from '@/lib/constants'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { verified, userId } = body

    if (typeof verified !== 'boolean' || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: verified (boolean), userId' },
        { status: 400 }
      )
    }

    const incident = await prisma.incident.findUnique({ where: { id: params.id } })

    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 })
    }

    if (incident.status !== 'RESOLVED') {
      return NextResponse.json(
        { error: 'Can only verify incidents marked as RESOLVED' },
        { status: 400 }
      )
    }

    if (verified === false) {
      // Citizen says issue is NOT resolved — file a dispute
      await prisma.dispute.create({
        data: {
          incidentId: params.id,
          reportedById: userId,
          reason: 'Citizen verification failed — issue not actually resolved',
          status: 'PENDING',
        },
      })

      await prisma.incident.update({
        where: { id: params.id },
        data: { status: 'DISPUTED' },
      })

      await prisma.auditLog.create({
        data: {
          incidentId: params.id,
          action: 'CITIZEN_REJECTED_RESOLUTION',
          actorId: userId,
          actorRole: 'CITIZEN',
          metadata: { verified: false },
        },
      })

      return NextResponse.json({
        success: true,
        action: 'DISPUTED',
        message: 'Your report has been recorded. The incident has been re-opened for review.',
      })
    }

    // Citizen confirms resolution — log verification
    await prisma.auditLog.create({
      data: {
        incidentId: params.id,
        action: 'CITIZEN_VERIFIED_RESOLUTION',
        actorId: userId,
        actorRole: 'CITIZEN',
        metadata: { verified: true },
      },
    })

    // Count total verifications for this incident
    const verificationCount = await prisma.auditLog.count({
      where: { incidentId: params.id, action: 'CITIZEN_VERIFIED_RESOLUTION' },
    })

    let finalStatus = 'RESOLVED'

    // Auto-close if enough citizens verified
    if (verificationCount >= VERIFICATIONS_TO_CLOSE) {
      await prisma.incident.update({
        where: { id: params.id },
        data: { status: 'CLOSED', closedAt: new Date() },
      })
      finalStatus = 'CLOSED'

      await prisma.auditLog.create({
        data: {
          incidentId: params.id,
          action: 'INCIDENT_AUTO_CLOSED',
          metadata: { verifications: verificationCount },
        },
      })
    }

    return NextResponse.json({
      success: true,
      action: finalStatus,
      verificationCount,
      message:
        finalStatus === 'CLOSED'
          ? 'Issue verified and closed. Thank you for confirming!'
          : `Verification recorded (${verificationCount}/${VERIFICATIONS_TO_CLOSE} needed to close).`,
    })
  } catch (error) {
    console.error('Verification error:', error)
    return NextResponse.json({ error: 'Failed to process verification' }, { status: 500 })
  }
}
