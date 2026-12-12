/**
 * Geo-spatial clustering logic — the core innovation of Nivaran AI
 *
 * When multiple citizens report the same civic issue, Nivaran groups them
 * into one incident instead of creating 30 separate complaints.
 * This gives officers one consolidated, evidence-rich report.
 */

import { Category, Severity, Status } from '@prisma/client'
import { prisma } from '@/lib/db'
import {
  CLUSTERING_RADIUS_METERS,
  INCIDENT_MERGE_WINDOW_DAYS,
  getSeverityFromReportCount,
} from '@/lib/constants'

/**
 * Calculate distance between two coordinates using the Haversine formula.
 * Returns distance in meters.
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000 // Earth's radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180

  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export interface NearbyIncident {
  id: string
  title: string
  category: Category
  status: Status
  severity: Severity
  lat: number
  lng: number
  address: string
  reportCount: number
  distance: number
  createdAt: Date
}

/**
 * Find open incidents near a location with the same category.
 * Uses bounding box pre-filter then Haversine for precision.
 */
export async function findNearbyIncidents(
  lat: number,
  lng: number,
  category: Category,
  radiusMeters: number = CLUSTERING_RADIUS_METERS
): Promise<NearbyIncident[]> {
  // Approximate bounding box (1 degree lat ≈ 111 km)
  const latDelta = radiusMeters / 111000
  const lngDelta = radiusMeters / (111000 * Math.cos((lat * Math.PI) / 180))

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - INCIDENT_MERGE_WINDOW_DAYS)

  const candidates = await prisma.incident.findMany({
    where: {
      category,
      status: { in: ['OPEN', 'IN_PROGRESS'] },
      lat: { gte: lat - latDelta, lte: lat + latDelta },
      lng: { gte: lng - lngDelta, lte: lng + lngDelta },
      createdAt: { gte: cutoffDate },
    },
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      severity: true,
      lat: true,
      lng: true,
      address: true,
      reportCount: true,
      createdAt: true,
    },
  })

  // Filter by precise distance and sort closest first
  return candidates
    .map((incident) => ({
      ...incident,
      distance: haversineDistance(lat, lng, incident.lat, incident.lng),
    }))
    .filter((incident) => incident.distance <= radiusMeters)
    .sort((a, b) => a.distance - b.distance)
}

export interface MergeDecision {
  merge: boolean
  incidentId?: string
  distance?: number
  reason: string
}

/**
 * Decide whether a new report should merge with an existing incident.
 * Returns the best candidate incident if merge is recommended.
 */
export function shouldMergeWithExisting(
  nearby: NearbyIncident[]
): MergeDecision {
  if (nearby.length === 0) {
    return { merge: false, reason: 'No nearby open incidents found' }
  }

  // Best candidate: closest incident within radius
  const best = nearby[0]

  return {
    merge: true,
    incidentId: best.id,
    distance: best.distance,
    reason: `Found existing incident ${best.reportCount} reports, ${Math.round(best.distance)}m away`,
  }
}

/**
 * Recalculate severity after a new report is added to an incident.
 * More reports = higher severity (reflects community impact).
 */
export function recalculateSeverity(
  currentSeverity: Severity,
  newReportCount: number,
  newReportSeverity: Severity
): Severity {
  const severityOrder: Record<Severity, number> = { LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 }
  const orderToSeverity: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

  // Take the higher of current and new report severity
  const baseSeverityIndex = Math.max(
    severityOrder[currentSeverity],
    severityOrder[newReportSeverity]
  )
  const baseSeverity = orderToSeverity[baseSeverityIndex]

  // Then escalate based on report count
  return getSeverityFromReportCount(newReportCount, baseSeverity)
}

/**
 * Get incidents in a bounding box for map display
 */
export async function getIncidentsInBounds(
  swLat: number,
  swLng: number,
  neLat: number,
  neLng: number
) {
  return prisma.incident.findMany({
    where: {
      lat: { gte: swLat, lte: neLat },
      lng: { gte: swLng, lte: neLng },
    },
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      severity: true,
      lat: true,
      lng: true,
      reportCount: true,
      address: true,
      createdAt: true,
    },
    orderBy: { reportCount: 'desc' },
    take: 200,
  })
}
