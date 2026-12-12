import { NextRequest, NextResponse } from 'next/server'
import { generateForecast } from '@/lib/ai/forecasting'

/**
 * GET /api/predictions?city=Bhubaneswar
 *
 * Returns predicted incident hotspots for the next 30 days
 * based on historical patterns.
 */
export async function GET(request: NextRequest) {
  try {
    const city = request.nextUrl.searchParams.get('city') ?? 'Bhubaneswar'
    const forecast = await generateForecast(city)

    return NextResponse.json(forecast)
  } catch (error) {
    console.error('Forecast error:', error)
    return NextResponse.json({ error: 'Forecast failed' }, { status: 500 })
  }
}
