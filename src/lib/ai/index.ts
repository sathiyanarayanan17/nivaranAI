/**
 * Main AI pipeline orchestrator
 * Coordinates: translate → classify → analyze photos → find nearby → decide merge/create
 */

import { Category, Severity } from '@prisma/client'
import { detectLanguage, translateToEnglish, processVoiceInput } from './bhashini'
import { classifyComplaint, ClassificationResult } from './classifier'
import { analyzeMultiplePhotos, PhotoAnalysis } from './vision'
import {
  findNearbyIncidents,
  shouldMergeWithExisting,
  NearbyIncident,
  MergeDecision,
} from './clustering'
import { CLUSTERING_RADIUS_METERS } from '@/lib/constants'

export interface ReportInput {
  text?: string
  language?: string
  audioBase64?: string
  imageUrls?: string[]
  lat: number
  lng: number
  userId: string
}

export interface ProcessedReport {
  originalText: string
  translatedText: string
  detectedLanguage: string
  classification: ClassificationResult
  photoAnalyses: PhotoAnalysis[]
  nearbyIncidents: NearbyIncident[]
  mergeDecision: MergeDecision
  recommendedAction: 'CREATE_NEW' | 'MERGE_EXISTING'
  targetIncidentId?: string
}

export async function processNewReport(input: ReportInput): Promise<ProcessedReport> {
  let originalText = ''
  let translatedText = ''
  let detectedLanguage = input.language ?? 'en'

  // Step 1: Get text from voice or typed input
  if (input.audioBase64) {
    const lang = input.language ?? 'hi'
    const voice = await processVoiceInput(input.audioBase64, lang)
    originalText = voice.originalText
    translatedText = voice.translatedText
    detectedLanguage = voice.language
  } else if (input.text) {
    originalText = input.text

    // Auto-detect language if not provided
    if (!input.language || input.language === 'auto') {
      detectedLanguage = await detectLanguage(input.text)
    }

    translatedText = await translateToEnglish(originalText, detectedLanguage)
  } else {
    throw new Error('Either text or audioBase64 must be provided')
  }

  // Step 2: Analyze photos in parallel with text classification
  const [photoResult, initialClassification] = await Promise.all([
    input.imageUrls && input.imageUrls.length > 0
      ? analyzeMultiplePhotos(input.imageUrls)
      : Promise.resolve({ analyses: [], combined: null }),
    classifyComplaint(translatedText),
  ])

  // Step 3: Re-classify combining text + photo evidence
  let classification = initialClassification
  if (photoResult.combined?.issueDetected) {
    const photoDesc = photoResult.combined.description
    // Reclassify with photo context if photo gives higher confidence
    if (photoResult.combined.confidence > initialClassification.confidence) {
      classification = await classifyComplaint(translatedText, photoDesc)
    }
    // Escalate severity if photo shows worse condition
    const photoSeverityOrder: Record<Severity, number> = { LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 }
    if (photoSeverityOrder[photoResult.combined.severity] > photoSeverityOrder[classification.severity]) {
      classification = { ...classification, severity: photoResult.combined.severity }
    }
  }

  // Step 4: Find nearby incidents
  const nearbyIncidents = await findNearbyIncidents(
    input.lat,
    input.lng,
    classification.category,
    CLUSTERING_RADIUS_METERS
  )

  // Step 5: Decide merge or create
  const mergeDecision = shouldMergeWithExisting(nearbyIncidents)

  return {
    originalText,
    translatedText,
    detectedLanguage,
    classification,
    photoAnalyses: photoResult.analyses,
    nearbyIncidents,
    mergeDecision,
    recommendedAction: mergeDecision.merge ? 'MERGE_EXISTING' : 'CREATE_NEW',
    targetIncidentId: mergeDecision.incidentId,
  }
}

// Re-export for convenience
export { detectLanguage, translateToEnglish } from './bhashini'
export { classifyComplaint } from './classifier'
export { analyzeComplaintPhoto } from './vision'
export { findNearbyIncidents, haversineDistance } from './clustering'
