import { NextRequest, NextResponse } from 'next/server'
import { generateScorecard } from '@/lib/ai/scorecard'

/**
 * GET /api/scorecard
 *
 * Returns the ward-level SLA scorecard.
 * Public endpoint — citizens can see how their ward is performing.
 */
export async function GET(request: NextRequest) {
  try {
    const scorecard = await generateScorecard()
    return NextResponse.json(scorecard)
  } catch (error) {
    console.error('Scorecard error:', error)
    return NextResponse.json({ error: 'Scorecard generation failed' }, { status: 500 })
  }
}
