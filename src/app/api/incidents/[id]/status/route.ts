import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { notifyCitizen } from '@/lib/notifications'
import { Status } from '@prisma/client'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, note, photoUrls, actorId } = body

    if (!status || !actorId) {
      return NextResponse.json(
        { error: 'Missing required fields: status, actorId' },
        { status: 400 }
      )
    }

    // Verify actor is an officer or admin
    const actor = await prisma.user.findUnique({ where: { id: actorId } })
    if (!actor || (actor.role !== 'OFFICER' && actor.role !== 'ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized: Only officers can update incident status' },
        { status: 403 }
      )
    }

    const incident = await prisma.incident.findUnique({
      where: { id: params.id },
      include: { reports: { include: { user: true } } },
    })

    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 })
    }

    // Human approval gate: RESOLVED and CLOSED are irreversible actions
    // The officer's explicit PATCH is the approval — no auto-close
    const updateData: Record<string, unknown> = {
      status: status as Status,
      updatedAt: new Date(),
    }

    if (status === 'RESOLVED') {
      updateData.resolvedAt = new Date()
      updateData.resolvedById = actorId
      if (photoUrls?.length) {
        updateData.resolutionPhotos = photoUrls
      }
    }

    if (status === 'CLOSED') {
      updateData.closedAt = new Date()
    }

    // Update incident
    const updated = await prisma.incident.update({
      where: { id: params.id },
      data: updateData,
    })

    // Create status update record
    await prisma.statusUpdate.create({
      data: {
        incidentId: params.id,
        actorId,
        actorRole: actor.role,
        fromStatus: incident.status,
        toStatus: status as Status,
        note: note ?? null,
        photoUrls: photoUrls ?? [],
      },
    })

    // Audit log
    await prisma.auditLog.create({
      data: {
        incidentId: params.id,
        action: 'STATUS_UPDATED',
        actorId,
        actorRole: actor.role,
        metadata: {
          from: incident.status,
          to: status,
          note: note ?? '',
          photosAttached: (photoUrls ?? []).length,
        },
      },
    })

    // Notify all citizens who reported this incident
    const uniqueReporters = new Map<string, { phone: string; language: string }>()
    for (const report of incident.reports) {
      uniqueReporters.set(report.user.id, {
        phone: report.user.phone,
        language: report.user.language,
      })
    }

    for (const reporter of uniqueReporters.values()) {
      await notifyCitizen(reporter.phone, status, reporter.language, {
        issue: incident.title,
        department: 'Municipal Corporation',
        id: params.id,
      })
    }

    return NextResponse.json({ success: true, incident: updated })
  } catch (error) {
    console.error('Status update error:', error)
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 })
  }
}
