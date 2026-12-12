'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Trophy, TrendingDown, AlertTriangle, Clock, ThumbsDown, Loader2, Info } from 'lucide-react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from 'recharts'

interface DeptScore {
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

interface Scorecard {
  departments: DeptScore[]
  cityAvgResolutionDays: number
  cityResolutionRate: number
  cityDisputeRate: number
  worstPerformer: string
  bestPerformer: string
  generatedAt: string
}

const GRADE_COLORS: Record<string, string> = {
  A: 'bg-green-100 text-green-800 border-green-200',
  B: 'bg-blue-100 text-blue-800 border-blue-200',
  C: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  D: 'bg-orange-100 text-orange-800 border-orange-200',
  F: 'bg-red-100 text-red-800 border-red-200',
}

const SCORE_BAR_COLOR = (score: number) => {
  if (score >= 75) return '#16a34a'
  if (score >= 55) return '#d97706'
  if (score >= 40) return '#ea580c'
  return '#dc2626'
}

export default function ScorecardPage() {
  const [scorecard, setScorecard] = useState<Scorecard | null>(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<DeptScore | null>(null)

  useEffect(() => {
    fetch('/api/scorecard')
      .then((r) => r.json())
      .then((d) => {
        setScorecard(d)
        setSelected(d.departments?.[0] ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Computing accountability scores...</p>
        </div>
      </div>
    )
  }

  const radarData = selected
    ? [
        { metric: 'Resolution Rate', value: Math.round((selected.resolvedIncidents / Math.max(selected.totalIncidents, 1)) * 100) },
        { metric: 'Speed', value: Math.max(0, 100 - (selected.avgResolutionDays ?? 14) * 7) },
        { metric: 'Honesty', value: 100 - selected.disputeRate },
        { metric: 'Response', value: selected.openBacklog === 0 ? 100 : Math.max(0, 100 - selected.openBacklog * 10) },
        { metric: 'No Escalation', value: 100 - selected.escalationRate },
      ]
    : []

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
                <Trophy className="w-5 h-5 text-yellow-500" />
                Department Accountability Scorecard
              </h1>
              <p className="text-xs text-gray-500">Public · Updated live · Bhubaneswar Municipal</p>
            </div>
          </div>
          <span className="text-xs text-gray-400 bg-yellow-50 px-3 py-1.5 rounded-lg">
            📊 Public Accountability Report
          </span>
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-amber-50 border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-start gap-3">
          <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            <strong>Why this matters:</strong> Every department is scored on resolution speed, dispute rate
            (fake closures caught by citizens), backlog, and escalation rate. This creates public accountability
            that no existing government system provides.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* City summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="card text-center">
            <div className="text-3xl font-bold text-primary-600">{scorecard?.cityResolutionRate ?? 0}%</div>
            <div className="text-sm text-gray-500 mt-1">City Resolution Rate</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-purple-600">{scorecard?.cityAvgResolutionDays ?? 0}d</div>
            <div className="text-sm text-gray-500 mt-1">Avg Resolution Time</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-red-600">{scorecard?.cityDisputeRate ?? 0}%</div>
            <div className="text-sm text-gray-500 mt-1">Fake Closure Rate</div>
          </div>
        </div>

        {/* Best and worst */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-green-600 flex-shrink-0" />
            <div>
              <div className="text-xs text-green-600 font-semibold uppercase tracking-wide">Best Performer</div>
              <div className="font-bold text-green-900">{scorecard?.bestPerformer}</div>
            </div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <TrendingDown className="w-8 h-8 text-red-600 flex-shrink-0" />
            <div>
              <div className="text-xs text-red-600 font-semibold uppercase tracking-wide">Needs Improvement</div>
              <div className="font-bold text-red-900">{scorecard?.worstPerformer}</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Department list */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-semibold text-gray-900">Department Rankings</h2>
            {scorecard?.departments.map((dept, rank) => (
              <div
                key={dept.departmentCode}
                onClick={() => setSelected(dept)}
                className={`card cursor-pointer transition-all hover:shadow-md ${
                  selected?.departmentCode === dept.departmentCode ? 'ring-2 ring-primary-400' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    rank === 0 ? 'bg-yellow-100 text-yellow-700'
                    : rank === 1 ? 'bg-gray-100 text-gray-700'
                    : rank === 2 ? 'bg-orange-100 text-orange-700'
                    : 'bg-gray-50 text-gray-500'
                  }`}>
                    {rank + 1}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`badge border ${GRADE_COLORS[dept.grade]}`}>
                        Grade {dept.grade}
                      </span>
                      <span className="text-xs text-gray-500 truncate">{dept.departmentName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dept.avgResolutionDays ?? 'N/A'}d avg
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsDown className="w-3 h-3" />
                        {dept.disputeRate}% disputed
                      </span>
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {dept.openBacklog} backlog
                      </span>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="flex-shrink-0 text-right">
                    <div className="text-xl font-bold" style={{ color: SCORE_BAR_COLOR(dept.score) }}>
                      {dept.score}
                    </div>
                    <div className="text-xs text-gray-400">/ 100</div>
                  </div>
                </div>

                {/* Score bar visual */}
                <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${dept.score}%`,
                      backgroundColor: SCORE_BAR_COLOR(dept.score),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Radar chart for selected dept */}
          <div className="lg:col-span-2">
            <h2 className="font-semibold text-gray-900 mb-3">Performance Radar</h2>
            {selected && (
              <div className="card">
                <div className="text-center mb-4">
                  <span className={`badge border text-base px-3 py-1 ${GRADE_COLORS[selected.grade]}`}>
                    Grade {selected.grade}
                  </span>
                  <p className="text-sm font-medium text-gray-900 mt-2">{selected.departmentName}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {selected.score}<span className="text-sm text-gray-400 font-normal"> / 100</span>
                  </p>
                </div>

                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                    <Radar
                      dataKey="value"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total Incidents</span>
                    <span className="font-medium">{selected.totalIncidents}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Resolved</span>
                    <span className="font-medium text-green-600">{selected.resolvedIncidents}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Avg Resolution</span>
                    <span className="font-medium">{selected.avgResolutionDays ?? 'N/A'} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Dispute Rate</span>
                    <span className={`font-medium ${selected.disputeRate > 20 ? 'text-red-600' : 'text-green-600'}`}>
                      {selected.disputeRate}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Auto-escalated</span>
                    <span className={`font-medium ${selected.escalationRate > 10 ? 'text-red-600' : 'text-green-600'}`}>
                      {selected.escalationRate}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Score breakdown explanation */}
        <div className="card bg-gray-50 border-0">
          <h3 className="font-semibold text-gray-900 mb-3">How Scores Are Calculated</h3>
          <div className="grid md:grid-cols-5 gap-3 text-sm">
            {[
              { label: 'Resolution Rate', pts: '30 pts', desc: 'What % of incidents are resolved?' },
              { label: 'Speed', pts: '25 pts', desc: 'How fast? Baseline is 7 days.' },
              { label: 'No Fake Closures', pts: '25 pts', desc: 'Dispute rate from citizens.' },
              { label: 'Officer Response', pts: '10 pts', desc: 'Did officer acknowledge quickly?' },
              { label: 'No Auto-escalations', pts: '10 pts', desc: 'Did AI have to escalate?' },
            ].map((item) => (
              <div key={item.label} className="bg-white rounded-xl p-3 border border-gray-100">
                <div className="font-semibold text-gray-900 text-xs">{item.label}</div>
                <div className="text-primary-600 font-bold mt-1">{item.pts}</div>
                <div className="text-gray-500 text-xs mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
