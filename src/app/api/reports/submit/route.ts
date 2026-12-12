import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { processNewReport } from '@/lib/ai'
import { notifyOfficer } from '@/lib/notifications'
import { recalculateSeverity, detectChronicFailure } from '@/lib/ai/clustering'
import { detectDepartmentConflict } from '@/lib/ai/conflict'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, language, audioBase64, imageUrls, lat, lng, userId, address, city, state } = body

    if ((!text && !audioBase64) || !lat || !lng || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: (text or audioBase64), lat, lng, userId' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Run AI pipeline
    const processed = await processNewReport({
      text,
      language: language ?? user.language,
      audioBase64,
      imageUrls,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      userId,
    })

    // Find or create department
    let department = await prisma.department.findUnique({
      where: { code: processed.classification.department },
    })

    if (!department) {
      department = await prisma.department.create({
        data: {
          code: processed.classification.department,
          name: processed.classification.department.replace(/_/g, ' '),
        },
      })
    }

    // Cross-department conflict detection
    const conflict = detectDepartmentConflict(processed.classification, processed.translatedText)

    let secondaryDept = null
    if (conflict.hasConflict && conflict.secondaryDepartment) {
      secondaryDept = await prisma.department.findUnique({
        where: { code: conflict.secondaryDepartment },
      })
      if (!secondaryDept) {
        secondaryDept = await prisma.department.create({
          data: {
            code: conflict.secondaryDepartment,
            name: conflict.secondaryDepartment.replace(/_/g, ' '),
          },
        })
      }
    }

    let incidentId: string
    let action: 'MERGED' | 'CREATED'

    if (processed.recommendedAction === 'MERGE_EXISTING' && processed.targetIncidentId) {
      const existing = await prisma.incident.findUnique({
        where: { id: processed.targetIncidentId },
      })

      if (!existing) {
        // Incident closed between AI check and DB write — create new instead
        const created = await createNewIncident()
        incidentId = created
        action = 'CREATED'
      } else {
        const newCount = existing.reportCount + 1
        const newSeverity = recalculateSeverity(
          existing.severity,
          newCount,
          processed.classification.severity
        )

        await prisma.incident.update({
          where: { id: existing.id },
          data: {
            reportCount: newCount,
            severity: newSeverity,
            evidencePhotos: [...existing.evidencePhotos, ...(imageUrls ?? [])],
            updatedAt: new Date(),
          },
        })

        await prisma.report.create({
          data: {
            incidentId: existing.id,
            userId,
            description: processed.translatedText,
            language: processed.detectedLanguage,
            originalText: processed.originalText,
            translatedText: processed.translatedText,
            photoUrls: imageUrls ?? [],
            lat: parseFloat(lat),
            lng: parseFloat(lng),
          },
        })

        await prisma.auditLog.create({
          data: {
            incidentId: existing.id,
            action: 'REPORT_MERGED',
            actorId: userId,
            actorRole: 'CITIZEN',
            metadata: {
              reportCount: newCount,
              distance: processed.mergeDecision.distance,
              language: processed.detectedLanguage,
            },
          },
        })

        incidentId = existing.id
        action = 'MERGED'
      }
    } else {
      const created = await createNewIncident()
      incidentId = created
      action = 'CREATED'
    }

    async function createNewIncident(): Promise<string> {
      const incident = await prisma.incident.create({
        data: {
          title: processed.classification.summary,
          category: processed.classification.category,
          severity: processed.classification.severity,
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          address: address ?? 'Location not specified',
          city: city ?? 'Unknown',
          state: state ?? 'Unknown',
          departmentId: department!.id,
          secondaryDepartmentId: secondaryDept?.id ?? null,
          isJointIncident: conflict.jointIncidentRequired,
          aiConfidence: processed.classification.confidence,
          evidencePhotos: imageUrls ?? [],
          reportCount: 1,
        },
      })

      await prisma.report.create({
        data: {
          incidentId: incident.id,
          userId,
          description: processed.translatedText,
          language: processed.detectedLanguage,
          originalText: processed.originalText,
          translatedText: processed.translatedText,
          photoUrls: imageUrls ?? [],
          lat: parseFloat(lat),
          lng: parseFloat(lng),
        },
      })

      await prisma.auditLog.create({
        data: {
          incidentId: incident.id,
          action: 'INCIDENT_CREATED',
          actorId: userId,
          actorRole: 'CITIZEN',
          metadata: {
            classification: processed.classification,
            language: processed.detectedLanguage,
            aiConfidence: processed.classification.confidence,
            conflictDetected: conflict.hasConflict,
            conflictReason: conflict.conflictReason,
            isJointIncident: conflict.jointIncidentRequired,
          },
        },
      })

      // Log conflict if detected
      if (conflict.hasConflict) {
        await prisma.auditLog.create({
          data: {
            incidentId: incident.id,
            action: 'JOINT_INCIDENT_FLAGGED',
            metadata: {
              primaryDepartment: conflict.primaryDepartment,
              secondaryDepartment: conflict.secondaryDepartment,
              reason: conflict.conflictReason,
            },
          },
        })
      }

      // Check for chronic failure
      const isChronic = await detectChronicFailure(
        parseFloat(lat), parseFloat(lng),
        processed.classification.category,
        incident.id
      )

      if (isChronic) {
        await prisma.incident.update({
          where: { id: incident.id },
          data: { isChronic: true },
        })
      }

      if (department?.contactEmail) {
        await notifyOfficer(department.contactEmail, {
          id: incident.id,
          title: incident.title,
          category: incident.category,
          severity: incident.severity,
          reportCount: 1,
          address: incident.address,
        })
      }

      return incident.id
    }

    const finalIncident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: { department: true, _count: { select: { reports: true } } },
    })

    return NextResponse.json({
      success: true,
      action,
      incidentId,
      incident: finalIncident,
      aiResult: {
        detectedLanguage: processed.detectedLanguage,
        category: processed.classification.category,
        severity: processed.classification.severity,
        confidence: processed.classification.confidence,
        nearbyFound: processed.nearbyIncidents.length,
        conflictDetected: conflict.hasConflict,
        isJointIncident: conflict.jointIncidentRequired,
        conflictReason: conflict.conflictReason,
      },
    })
  } catch (error) {
    console.error('Report submission error:', error)
    return NextResponse.json(
      { error: 'Failed to process report', details: (error as Error).message },
      { status: 500 }
    )
  }
}
