/**
 * LLM-based complaint classifier using OpenAI GPT-4o
 * Classifies civic complaints into category, department, severity
 */

import { Category, Severity } from '@prisma/client'

export interface ClassificationResult {
  category: Category
  department: string
  severity: Severity
  keywords: string[]
  locationHint: string
  summary: string
  confidence: number
  reasoning: string
}

const SYSTEM_PROMPT = `You are an expert Indian municipal services classifier. Your job is to analyze citizen complaints about civic issues in Indian cities and towns.

You understand:
- Indian municipal structure: Nagar Nigam, Nagar Panchayat, Municipal Corporation, Ward offices
- PWD (Public Works Department) handles major roads and bridges
- Municipal corporations handle local roads, drainage, streetlights, water supply, garbage
- Common Indian civic problems: nali/naala (drainage), pothole on road, garbage dump, bijli (electricity/streetlights), paani supply, encroachment on footpath/park

CATEGORIES:
- DRAINAGE: blocked drains, waterlogging, flooding, nali/naala overflow, sewage on road
- GARBAGE: garbage not collected, dump yard overflow, littering, solid waste
- ROAD: potholes, road damage, broken road, speed breaker issue, road cave-in
- STREETLIGHT: broken streetlight, light not working, dark road at night
- WATER: no water supply, low pressure, contaminated water, pipe leakage
- ENCROACHMENT: illegal construction, footpath blocked, park occupied
- OTHER: anything that doesn't fit above

DEPARTMENTS:
- MUNICIPAL_DRAINAGE: for DRAINAGE
- MUNICIPAL_SANITATION: for GARBAGE
- PWD_ROADS: for ROAD
- MUNICIPAL_ELECTRICITY: for STREETLIGHT
- MUNICIPAL_WATER: for WATER
- MUNICIPAL_ENFORCEMENT: for ENCROACHMENT
- MUNICIPAL_GENERAL: for OTHER

SEVERITY:
- LOW: minor inconvenience, cosmetic issue
- MEDIUM: regular disruption to daily life
- HIGH: significant disruption, health/safety risk
- CRITICAL: immediate danger, disease outbreak risk, major road hazard

Respond ONLY with valid JSON in this exact format:
{
  "category": "DRAINAGE",
  "department": "MUNICIPAL_DRAINAGE",
  "severity": "HIGH",
  "keywords": ["waterlogging", "nala", "blocked"],
  "locationHint": "near bus stand",
  "summary": "One-sentence summary in English",
  "confidence": 0.92,
  "reasoning": "Brief explanation of classification"
}`

export async function classifyComplaint(
  text: string,
  photoDescription?: string
): Promise<ClassificationResult> {
  const OpenAI = (await import('openai')).default
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  const userContent = photoDescription
    ? `Complaint text: "${text}"\n\nPhoto analysis: ${photoDescription}`
    : `Complaint text: "${text}"`

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userContent },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
      max_tokens: 500,
    })

    const content = response.choices[0]?.message?.content
    if (!content) throw new Error('Empty response from OpenAI')

    const parsed = JSON.parse(content) as ClassificationResult

    // Validate required fields
    if (!parsed.category || !parsed.department || !parsed.severity) {
      throw new Error('Invalid classification response structure')
    }

    return parsed
  } catch (error) {
    console.error('Classification failed:', error)

    // Fallback: keyword-based classification
    return fallbackClassify(text)
  }
}

function fallbackClassify(text: string): ClassificationResult {
  const lower = text.toLowerCase()

  let category: Category = 'OTHER'
  let department = 'MUNICIPAL_GENERAL'

  if (/drain|nali|naala|waterlog|flood|sewage|water.?log/.test(lower)) {
    category = 'DRAINAGE'
    department = 'MUNICIPAL_DRAINAGE'
  } else if (/garbage|trash|waste|kachra|dump|litter|sanit/.test(lower)) {
    category = 'GARBAGE'
    department = 'MUNICIPAL_SANITATION'
  } else if (/road|pothole|crater|surface|path|footpath|sadak/.test(lower)) {
    category = 'ROAD'
    department = 'PWD_ROADS'
  } else if (/light|lamp|dark|bijli|streetlight/.test(lower)) {
    category = 'STREETLIGHT'
    department = 'MUNICIPAL_ELECTRICITY'
  } else if (/water|pipe|leak|supply|paani|tap/.test(lower)) {
    category = 'WATER'
    department = 'MUNICIPAL_WATER'
  } else if (/encroach|illegal|block|occupy|construction/.test(lower)) {
    category = 'ENCROACHMENT'
    department = 'MUNICIPAL_ENFORCEMENT'
  }

  return {
    category,
    department,
    severity: 'MEDIUM',
    keywords: [],
    locationHint: '',
    summary: text.substring(0, 100),
    confidence: 0.5,
    reasoning: 'Fallback keyword classification (AI unavailable)',
  }
}
