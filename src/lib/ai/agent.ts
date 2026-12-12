/**
 * Auto-escalation agent
 *
 * Runs on a schedule (or triggered per-request for demo).
 * If an incident has 5+ reports, is HIGH/CRITICAL severity,
 * and has had no officer response in 48 hours → escalate automatically.
 *
 * This is the "agentic" behaviour the problem statement asks for:
 * the system acts autonomously but logs every decision for human review.
 */

import { prisma } from '@/lib/db'
import {
  ESCALATION_THRESHOLD_HOURS,
  ESCALATION_MIN_REPORTS,
  CHRONIC_FAILURE_THRESHOLD,
  CHRONIC_FAILURE_WINDOW_DAYS,
} from '@/lib/constants'
import { notifyOfficer } from '@/lib/notifications'

export interface EscalationResult {
  escalated: string[]   // incident IDs escalated
  chronic: string[]     // incident IDs flagged as chronic
  checked: number
}

/**
 * Check all open incidents and escalate those that meet the threshold.
 * Called by the /api/agent/escalate endpoint (can be triggered by a cron job).
 */
export async function runEscalationAgent(): Promise<EscalationResult> {
  const thresholdTime = new Date(Date.now() - ESCALATION_THRESHOLD_HOURS * 60 * 60 * 1000)

  // Find incidents that are open/in-progress, high severity, old enough, enough reports
  const candidates = await prisma.incident.findMany({
    where: {
      status: { in: ['OPEN', 'IN_PROGRESS'] },
      severity: { in: ['HIGH', 'CRITICAL'] },
      reportCount: { gte: ESCALATION_MIN_REPORTS },
      updatedAt: { lte: thresholdTime },
    },
    include: {
      department: true,
      statusUpdates: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  })

  const escalated: string[] = []

  for (const incident of candidates) {
    // Check if there's been any officer activity since creation
    const lastOfficerAction = incident.statusUpdates.find(
      (u) => u.actorRole === 'OFFICER' || u.actorRole === 'ADMIN'
    )

    const hoursSinceCreation =
      (Date.now() - incident.createdAt.getTime()) / (1000 * 60 * 60)

    if (!lastOfficerAction && hoursSinceCreation >= ESCALATION_THRESHOLD_HOURS) {
      // Escalate
      await prisma.incident.update({
        where: { id: incident.id },
        data: { status: 'ESCALATED', severity: 'CRITICAL', updatedAt: new Date() },
      })

      await prisma.auditLog.create({
        data: {
          incidentId: incident.id,
          action: 'AUTO_ESCALATED',
          metadata: {
            reason: `No officer response in ${Math.round(hoursSinceCreation)} hours`,
            reportCount: incident.reportCount,
            previousSeverity: incident.severity,
            agentVersion: '1.0',
          },
        },
      })

      // Notify senior officer / department head
      if (incident.department?.contactEmail) {
        await notifyOfficer(incident.department.contactEmail, {
          id: incident.id,
          title: `[AUTO-ESCALATED] ${incident.title}`,
          category: incident.category,
          severity: 'CRITICAL',
          reportCount: incident.reportCount,
          address: incident.address,
        })
      }

      escalated.push(incident.id)
    }
  }

  return { escalated, chronic: [], checked: candidates.length }
}

/**
 * Detect chronic infrastructure failures.
 * If the same location (within 200m) has had 3+ CLOSED incidents
 * of the same category in the last 60 days, flag the new one as chronic.
 */
export async function detectChronicFailure(
  lat: number,
  lng: number,
  category: string,
  newIncidentId: string
): Promise<boolean> {
  const windowStart = new Date(Date.now() - CHRONIC_FAILURE_WINDOW_DAYS * 24 * 60 * 60 * 1000)

  const latDelta = 200 / 111000
  const lngDelta = 200 / (111000 * Math.cos((lat * Math.PI) / 180))

  const previousIncidents = await prisma.incident.findMany({
    where: {
      category: category as any,
      status: { in: ['CLOSED', 'RESOLVED'] },
      lat: { gte: lat - latDelta, lte: lat + latDelta },
      lng: { gte: lng - lngDelta, lte: lng + lngDelta },
      createdAt: { gte: windowStart },
      id: { not: newIncidentId },
    },
  })

  if (previousIncidents.length >= CHRONIC_FAILURE_THRESHOLD - 1) {
    // This is the Nth recurrence — flag it
    await prisma.incident.update({
      where: { id: newIncidentId },
      data: { severity: 'CRITICAL' },
    })

    await prisma.auditLog.create({
      data: {
        incidentId: newIncidentId,
        action: 'CHRONIC_FAILURE_DETECTED',
        metadata: {
          previousIncidentCount: previousIncidents.length,
          windowDays: CHRONIC_FAILURE_WINDOW_DAYS,
          previousIds: previousIncidents.map((i) => i.id),
          agentNote:
            'This location has had repeated issues of the same type. Routing to senior officer.',
        },
      },
    })

    return true
  }

  return false
}

/**
 * Generate an AI briefing for an officer about an incident.
 * Summarises all community reports, suggests action, cites similar past incidents.
 */
export async function generateOfficerBriefing(incidentId: string): Promise<string> {
  const OpenAI = (await import('openai')).default
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  const incident = await prisma.incident.findUnique({
    where: { id: incidentId },
    include: {
      reports: { take: 10, orderBy: { createdAt: 'desc' } },
      department: true,
    },
  })

  if (!incident) return 'Incident not found.'

  const reportSummaries = incident.reports
    .map((r, i) => `${i + 1}. (${r.language}) "${r.translatedText ?? r.description}"`)
    .join('\n')

  const prompt = `You are an AI assistant for a municipal officer in India.

Incident: ${incident.title}
Category: ${incident.category}
Severity: ${incident.severity}
Location: ${incident.address}, ${incident.city}
Total community reports: ${incident.reportCount}
Department: ${incident.department?.name ?? 'Unknown'}

Sample citizen reports:
${reportSummaries}

Write a concise officer briefing (5-6 sentences max) that:
1. Summarises the core problem in plain English
2. Notes the dominant language of reporters
3. Suggests a specific, actionable next step
4. Mentions urgency based on report count and severity
5. Flags if this seems like a recurring/chronic issue

Be direct and factual. No fluff.`

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 300,
      temperature: 0.3,
    })
    return response.choices[0]?.message?.content ?? 'Briefing generation failed.'
  } catch {
    return `${incident.reportCount} citizens reported ${incident.category.toLowerCase()} issues at ${incident.address}. Severity: ${incident.severity}. Recommended action: dispatch field team for inspection.`
  }
}
