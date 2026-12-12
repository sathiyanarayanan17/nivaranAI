/**
 * Cross-Department Conflict Detection
 *
 * Some civic issues fall on the boundary between two departments.
 * A broken road near a drain → PWD or Drainage?
 * A flooded footpath → Drainage or Roads?
 *
 * When AI confidence is low OR the complaint matches multiple categories,
 * Nivaran flags it as a joint incident requiring both departments.
 *
 * This solves the "department bounce" problem where citizens get passed
 * between departments with no one taking ownership.
 */

import { ClassificationResult } from './classifier'

export interface ConflictDetectionResult {
  hasConflict: boolean
  primaryDepartment: string
  secondaryDepartment: string | null
  conflictReason: string | null
  jointIncidentRequired: boolean
  recommendedOwner: string
}

// Pairs of categories that commonly overlap in Indian municipal context
const CONFLICT_PAIRS: Array<{
  categories: string[]
  departments: string[]
  description: string
}> = [
  {
    categories: ['DRAINAGE', 'ROAD'],
    departments: ['MUNICIPAL_DRAINAGE', 'PWD_ROADS'],
    description: 'Drain overflow causing road damage — both departments responsible',
  },
  {
    categories: ['DRAINAGE', 'WATER'],
    departments: ['MUNICIPAL_DRAINAGE', 'MUNICIPAL_WATER'],
    description: 'Sewage mixed with water supply — joint health hazard',
  },
  {
    categories: ['ROAD', 'STREETLIGHT'],
    departments: ['PWD_ROADS', 'MUNICIPAL_ELECTRICITY'],
    description: 'Road construction damaged streetlight infrastructure',
  },
  {
    categories: ['ENCROACHMENT', 'ROAD'],
    departments: ['MUNICIPAL_ENFORCEMENT', 'PWD_ROADS'],
    description: 'Encroachment blocking road — enforcement + road maintenance needed',
  },
  {
    categories: ['GARBAGE', 'WATER'],
    departments: ['MUNICIPAL_SANITATION', 'MUNICIPAL_WATER'],
    description: 'Garbage dump near water source — contamination risk',
  },
]

// Keywords that suggest multi-department involvement
const MULTI_DEPT_KEYWORDS: Record<string, string[]> = {
  DRAINAGE_ROAD: ['drain.*road', 'road.*flood', 'nali.*sadak', 'waterlog.*road', 'pothole.*drain'],
  DRAINAGE_WATER: ['sewage.*water', 'drain.*pipe', 'contamin', 'mixed.*water', 'paani.*ganda'],
  ROAD_LIGHT: ['road.*dark', 'light.*road', 'bijli.*sadak', 'pothole.*night'],
}

export function detectDepartmentConflict(
  classification: ClassificationResult,
  originalText: string
): ConflictDetectionResult {
  const lowText = (originalText + ' ' + (classification.keywords?.join(' ') ?? '')).toLowerCase()

  // Check if confidence is low — might be ambiguous
  const lowConfidence = classification.confidence < 0.72

  // Check for multi-keyword matches
  for (const [pairKey, patterns] of Object.entries(MULTI_DEPT_KEYWORDS)) {
    const matches = patterns.filter((p) => new RegExp(p, 'i').test(lowText))
    if (matches.length > 0) {
      const pairCategories = pairKey.split('_')
      const conflictPair = CONFLICT_PAIRS.find((cp) =>
        pairCategories.every((cat) => cp.categories.includes(cat))
      )

      if (conflictPair) {
        const secondaryDept = conflictPair.departments.find(
          (d) => d !== classification.department
        ) ?? null

        return {
          hasConflict: true,
          primaryDepartment: classification.department,
          secondaryDepartment: secondaryDept,
          conflictReason: conflictPair.description,
          jointIncidentRequired: true,
          recommendedOwner: classification.department,
        }
      }
    }
  }

  // Low confidence — flag for human review even without keyword match
  if (lowConfidence) {
    return {
      hasConflict: false,
      primaryDepartment: classification.department,
      secondaryDepartment: null,
      conflictReason: `AI classification confidence is ${Math.round(classification.confidence * 100)}% — human review recommended before routing`,
      jointIncidentRequired: false,
      recommendedOwner: classification.department,
    }
  }

  return {
    hasConflict: false,
    primaryDepartment: classification.department,
    secondaryDepartment: null,
    conflictReason: null,
    jointIncidentRequired: false,
    recommendedOwner: classification.department,
  }
}
