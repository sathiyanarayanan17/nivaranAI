/**
 * Vision model for analyzing complaint photographs
 * Uses GPT-4o Vision to identify civic issues in images
 */

import { Severity } from '@prisma/client'

export interface PhotoAnalysis {
  issueDetected: boolean
  issueType: string
  severity: Severity
  description: string
  confidence: number
  tags: string[]
}

const VISION_SYSTEM_PROMPT = `You are an expert at analyzing photographs of Indian civic infrastructure problems.

Analyze the image and identify civic issues such as:
- Drainage: blocked drains, waterlogging, sewage overflow, naala issues
- Roads: potholes, road damage, cave-ins, broken surfaces
- Garbage: waste dumps, overflowing bins, littering
- Streetlights: broken poles, dark areas, damaged fixtures
- Water: pipe leaks, damaged infrastructure, contamination
- Encroachment: illegal structures, blocked footpaths

Respond ONLY with valid JSON:
{
  "issueDetected": true,
  "issueType": "DRAINAGE",
  "severity": "HIGH",
  "description": "Detailed description of what is visible",
  "confidence": 0.87,
  "tags": ["waterlogging", "blocked drain", "road flooding"]
}

If no civic issue is detected:
{
  "issueDetected": false,
  "issueType": "NONE",
  "severity": "LOW",
  "description": "No civic issue detected in this image",
  "confidence": 0.9,
  "tags": []
}`

export async function analyzeComplaintPhoto(imageUrl: string): Promise<PhotoAnalysis> {
  const OpenAI = (await import('openai')).default
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: VISION_SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: imageUrl, detail: 'high' },
            },
            {
              type: 'text',
              text: 'Analyze this image for civic infrastructure issues in an Indian city.',
            },
          ],
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 400,
      temperature: 0.1,
    })

    const content = response.choices[0]?.message?.content
    if (!content) throw new Error('Empty vision response')

    const parsed = JSON.parse(content) as PhotoAnalysis
    return parsed
  } catch (error) {
    console.error('Vision analysis failed:', error)

    // Return neutral result if vision fails — complaint still proceeds
    return {
      issueDetected: true,
      issueType: 'UNKNOWN',
      severity: 'MEDIUM',
      description: 'Photo analysis unavailable. Issue classification based on text description.',
      confidence: 0,
      tags: [],
    }
  }
}

/**
 * Analyze multiple photos and return the most severe finding
 */
export async function analyzeMultiplePhotos(imageUrls: string[]): Promise<{
  analyses: PhotoAnalysis[]
  combined: PhotoAnalysis
}> {
  const analyses = await Promise.all(imageUrls.map((url) => analyzeComplaintPhoto(url)))

  // Pick the most severe and confident analysis
  const severityOrder: Record<Severity, number> = { LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 }

  const combined = analyses.reduce((best, current) => {
    if (!best.issueDetected) return current
    if (severityOrder[current.severity] > severityOrder[best.severity]) return current
    if (current.confidence > best.confidence) return current
    return best
  }, analyses[0])

  return { analyses, combined }
}
