/**
 * Ward-Level SLA Scorecard
 *
 * Scores every ward/department on:
 * - Average resolution time
 * - Dispute rate (fake closures caught by citizens)
 * - Open incident backlog
 * - Response rate (% incidents with any officer activity)
 * - Chronic failure rate
 *
 * Creates public accountability pressure — wards can see how they rank.
 */

import { prisma } from '@/lib/db'

export interface WardScore {
  wardName: string
  city: string
  totalIncidents: number
  resolvedIncidents: number
  avgResolutionDays: number | null
  disputeRate: number           // % of resolutions disputed
  openBacklog: number           // incidents open > 7 days
  responseRate: number          // % with at least one officer action
  escalationRate: number        // % auto-escalated (no response)
  score: number                 // 0–100 composite score
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  trend: 'improving' | 'stable' | 'declining'
}

export interface DepartmentScore {
  departmentCode: string
  departmentName: string
  totalIncidents: number
  resolvedIncidents: number
  avgResolutionDays: number | null
  disputeRate: number
  openBacklog: number
  escalationRate: number
  score: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
}

export interface ScorecardResult {
  departments: DepartmentScore[]
  cityAvgResolutionDays: number
  cityResolutionRate: number
  cityDisputeRate: number
  worstPerformer: string
  bestPerformer: string
  generatedAt: Date
}

function calculateGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
  if (score >= 85) return 'A'
  if (score >= 70) return 'B'
  if (score >= 55) return 'C'
  if (score >= 40) return 'D'
  return 'F'
}

function calculateScore(
  resolutionRate: number,       // 0–1
  avgResolutionDays: number,    // lower is better; 7 days = baseline
  disputeRate: number,          // 0–1, lower is better
  responseRate: number,         // 0–1, higher is better
  escalationRate: number        // 0–1, lower is better
): number {
  // Weighted composite score
  const resolutionScore = resolutionRate * 30                              // 30 pts: are problems getting solved?
  const speedScore = Math.max(0, (1 - avgResolutionDays / 14)) * 25       // 25 pts: how fast?
  const honestScore = (1 - disputeRate) * 25                              // 25 pts: no fake closures?
  const responseScore = responseRate * 10                                 // 10 pts: officers acknowledging?
  const escalationPenalty = escalationRate * 10                           // -10 pts: AI had to escalate?

  return Math.min(100, Math.max(0, Math.round(
    resolutionScore + speedScore + honestScore + responseScore - escalationPenalty
  )))
}

export async function generateScorecard(): Promise<ScorecardResult> {
  const departments = await prisma.department.findMany({
    include: {
      incidents: {
        include: {
          statusUpdates: { where: { actorRole: { in: ['OFFICER', 'ADMIN'] } }, take: 1 },
          disputes: true,
          auditLogs: { where: { action: 'AUTO_ESCALATED' } },
        },
      },
    },
  })

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const scores: DepartmentScore[] = []

  for (const dept of departments) {
    const incidents = dept.incidents
    if (incidents.length === 0) continue

    const resolved = incidents.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status))
    const disputed = incidents.filter((i) => i.disputes.length > 0)
    const openBacklog = incidents.filter(
      (i) => ['OPEN', 'IN_PROGRESS'].includes(i.status) && new Date(i.createdAt) < sevenDaysAgo
    )
    const withOfficerResponse = incidents.filter((i) => i.statusUpdates.length > 0)
    const escalated = incidents.filter((i) => i.auditLogs.length > 0)

    // Average resolution time
    const resolutionTimes = resolved
      .filter((i) => i.resolvedAt)
      .map((i) => (i.resolvedAt!.getTime() - i.createdAt.getTime()) / (1000 * 60 * 60 * 24))

    const avgResolutionDays = resolutionTimes.length > 0
      ? Math.round(resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length * 10) / 10
      : null

    const resolutionRate = incidents.length > 0 ? resolved.length / incidents.length : 0
    const disputeRate = resolved.length > 0 ? disputed.length / resolved.length : 0
    const responseRate = incidents.length > 0 ? withOfficerResponse.length / incidents.length : 0
    const escalationRate = incidents.length > 0 ? escalated.length / incidents.length : 0

    const score = calculateScore(
      resolutionRate,
      avgResolutionDays ?? 14,
      disputeRate,
      responseRate,
      escalationRate
    )

    scores.push({
      departmentCode: dept.code,
      departmentName: dept.name,
      totalIncidents: incidents.length,
      resolvedIncidents: resolved.length,
      avgResolutionDays,
      disputeRate: Math.round(disputeRate * 100),
      openBacklog: openBacklog.length,
      escalationRate: Math.round(escalationRate * 100),
      score,
      grade: calculateGrade(score),
    })
  }

  // If no real data, return demo scorecard
  if (scores.length === 0) {
    return generateDemoScorecard()
  }

  scores.sort((a, b) => b.score - a.score)

  const allResolved = scores.reduce((s, d) => s + d.resolvedIncidents, 0)
  const allTotal = scores.reduce((s, d) => s + d.totalIncidents, 0)
  const allResolutionDays = scores
    .filter((d) => d.avgResolutionDays !== null)
    .map((d) => d.avgResolutionDays!)

  return {
    departments: scores,
    cityAvgResolutionDays: allResolutionDays.length > 0
      ? Math.round(allResolutionDays.reduce((a, b) => a + b, 0) / allResolutionDays.length * 10) / 10
      : 0,
    cityResolutionRate: allTotal > 0 ? Math.round((allResolved / allTotal) * 100) : 0,
    cityDisputeRate: Math.round(scores.reduce((s, d) => s + d.disputeRate, 0) / scores.length),
    worstPerformer: scores[scores.length - 1]?.departmentName ?? 'N/A',
    bestPerformer: scores[0]?.departmentName ?? 'N/A',
    generatedAt: new Date(),
  }
}

function generateDemoScorecard(): ScorecardResult {
  const departments: DepartmentScore[] = [
    {
      departmentCode: 'MUNICIPAL_WATER',
      departmentName: 'Municipal Corporation – Water Supply',
      totalIncidents: 19, resolvedIncidents: 14,
      avgResolutionDays: 2.4, disputeRate: 7, openBacklog: 2,
      escalationRate: 5, score: 82, grade: 'B',
    },
    {
      departmentCode: 'MUNICIPAL_SANITATION',
      departmentName: 'Municipal Corporation – Sanitation',
      totalIncidents: 8, resolvedIncidents: 5,
      avgResolutionDays: 3.1, disputeRate: 10, openBacklog: 1,
      escalationRate: 0, score: 76, grade: 'B',
    },
    {
      departmentCode: 'MUNICIPAL_ELECTRICITY',
      departmentName: 'Municipal Corporation – Electricity',
      totalIncidents: 5, resolvedIncidents: 3,
      avgResolutionDays: 4.8, disputeRate: 0, openBacklog: 1,
      escalationRate: 0, score: 71, grade: 'B',
    },
    {
      departmentCode: 'MUNICIPAL_DRAINAGE',
      departmentName: 'Municipal Corporation – Drainage',
      totalIncidents: 12, resolvedIncidents: 4,
      avgResolutionDays: 7.2, disputeRate: 25, openBacklog: 5,
      escalationRate: 20, score: 44, grade: 'D',
    },
    {
      departmentCode: 'PWD_ROADS',
      departmentName: 'PWD – Roads & Bridges',
      totalIncidents: 7, resolvedIncidents: 2,
      avgResolutionDays: 11.5, disputeRate: 50, openBacklog: 3,
      escalationRate: 14, score: 28, grade: 'F',
    },
  ]

  return {
    departments,
    cityAvgResolutionDays: 5.8,
    cityResolutionRate: 56,
    cityDisputeRate: 18,
    worstPerformer: 'PWD – Roads & Bridges',
    bestPerformer: 'Municipal Corporation – Water Supply',
    generatedAt: new Date(),
  }
}
