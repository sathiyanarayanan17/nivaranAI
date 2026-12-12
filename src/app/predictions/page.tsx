'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ArrowLeft, Zap, TrendingUp, AlertTriangle, RotateCcw, Loader2, Info } from 'lucide-react'
import { CATEGORY_LABELS, SEVERITY_COLORS } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

const PredictionMap = dynamic(() => import('@/components/map/PredictionMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gray-100 rounded-2xl flex items-center justify-center">
      <div className="text-gray-500">Loading map...</div>
    </div>
  ),
})

interface Hotspot {
  lat: number
  lng: number
  category: string
  city: string
  address: string
  predictedSeverity: string
  confidence: number
  recurrenceCount: number
  lastOccurrence: string
  reasoning: string
  wardPattern: string
}

interface ForecastResult {
  hotspots: Hotspot[]
  forecastWindowDays: number
  basedOnIncidents: number
  generatedAt: string
}

export default function PredictionsPage() {
  const [forecast, setForecast] = useState<ForecastResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Hotspot | null>(null)

  useEffect(() => {
    fetch('/api/predictions?city=Bhubaneswar')
      .then((r) => r.json())
      .then((d) => { setForecast(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Analysing historical patterns...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-500 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-gray-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                Predictive Hotspot Forecast
              </h1>
              <p className="text-xs text-gray-500">
                Next {forecast?.forecastWindowDays ?? 30} days · Based on {forecast?.basedOnIncidents ?? 0} historical incidents
              </p>
            </div>
          </div>
          <div className="text-xs text-gray-400 bg-purple-50 px-3 py-1.5 rounded-lg">
            🔮 AI Forecast · Not a live report
          </div>
        </div>
      </div>

      {/* Explanation banner */}
      <div className="bg-purple-50 border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-start gap-3">
          <Info className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-purple-800">
            <strong>How this works:</strong> Nivaran analyses patterns in closed incidents to find locations
            with recurring problems. Officers can pre-position resources <em>before</em> citizens report again.
            This is proactive maintenance, not reactive complaint management.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Map */}
          <div className="lg:col-span-3 h-[500px]">
            <PredictionMap
              hotspots={forecast?.hotspots ?? []}
              onSelect={setSelected}
            />
          </div>

          {/* Hotspot list */}
          <div className="lg:col-span-2 space-y-3 overflow-y-auto max-h-[500px]">
            {forecast?.hotspots.length === 0 ? (
              <div className="card text-center py-8">
                <p className="text-gray-500 text-sm">No patterns detected yet. Build up historical data first.</p>
              </div>
            ) : (
              forecast?.hotspots.map((hotspot, i) => (
                <div
                  key={i}
                  onClick={() => setSelected(hotspot)}
                  className={`card cursor-pointer transition-all hover:shadow-md ${
                    selected === hotspot ? 'ring-2 ring-purple-400 bg-purple-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`badge ${SEVERITY_COLORS[hotspot.predictedSeverity] ?? 'bg-gray-100 text-gray-700'}`}>
                        {hotspot.predictedSeverity}
                      </span>
                      <span className="text-xs text-gray-500">
                        {CATEGORY_LABELS[hotspot.category] ?? hotspot.category}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                      {Math.round(hotspot.confidence * 100)}% likely
                    </span>
                  </div>

                  <p className="text-sm font-medium text-gray-900 mb-1">{hotspot.wardPattern}</p>
                  <p className="text-xs text-gray-500 mb-2 truncate">{hotspot.address}</p>

                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <RotateCcw className="w-3 h-3" />
                      {hotspot.recurrenceCount}x recurrence
                    </div>
                    <div>
                      Last: {formatDistanceToNow(new Date(hotspot.lastOccurrence), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Selected hotspot reasoning */}
        {selected && (
          <div className="mt-6 card border border-purple-200 bg-purple-50">
            <h3 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              AI Reasoning
            </h3>
            <p className="text-sm text-purple-800 leading-relaxed">{selected.reasoning}</p>
            <div className="mt-3 pt-3 border-t border-purple-200 flex items-center justify-between text-xs text-purple-600">
              <span>Confidence: {Math.round(selected.confidence * 100)}%</span>
              <span>{selected.recurrenceCount} historical occurrences</span>
              <span>Predicted severity: {selected.predictedSeverity}</span>
            </div>
          </div>
        )}

        {/* Bottom disclaimer */}
        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
          <AlertTriangle className="w-3 h-3" />
          Predictions are based on historical patterns and may not account for infrastructure upgrades.
          Human judgment required before dispatching resources.
        </div>
      </div>
    </div>
  )
}
