'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  MapPin,
  ArrowRight,
  Loader2,
} from 'lucide-react'
import { CATEGORY_LABELS, SEVERITY_COLORS, STATUS_COLORS } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

const CHART_COLORS = ['#6366f1', '#f97316', '#10b981', '#f59e0b', '#3b82f6', '#ec4899']

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  const metricCards = [
    {
      label: 'Total Incidents',
      value: stats?.totalIncidents ?? 0,
      icon: MapPin,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Resolved This Month',
      value: stats?.resolvedThisMonth ?? 0,
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      label: 'Avg Resolution',
      value: `${stats?.avgResolutionDays ?? 0}d`,
      icon: Clock,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      label: 'Disputed',
      value: stats?.disputedIncidents ?? 0,
      icon: AlertTriangle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">N</span>
              </div>
              <span className="font-bold text-gray-900">Nivaran AI</span>
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-600 font-medium">Officer Dashboard</span>
          </div>
          <Link href="/incidents" className="btn-primary text-sm py-2">
            View All Incidents
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Metric cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {metricCards.map((card) => {
            const Icon = card.icon
            return (
              <div key={card.label} className="card">
                <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <div className="text-2xl font-bold text-gray-900">{card.value}</div>
                <div className="text-sm text-gray-500 mt-0.5">{card.label}</div>
              </div>
            )
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Incidents by category */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">Incidents by Category</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats?.incidentsByCategory?.map((c: any) => ({
                name: CATEGORY_LABELS[c.category as keyof typeof CATEGORY_LABELS]?.split(' ')[0] ?? c.category,
                count: c.count,
              })) ?? []}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Incidents by status */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">Status Distribution</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats?.incidentsByStatus?.map((s: any) => ({
                    name: s.status,
                    value: s.count,
                  })) ?? []}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {stats?.incidentsByStatus?.map((_: any, index: number) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top incidents requiring attention */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Incidents Requiring Attention</h2>
            <span className="text-xs text-gray-500">Sorted by community report count</span>
          </div>

          <div className="space-y-3">
            {stats?.topIncidents?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">
                No open incidents. Great work!
              </p>
            ) : (
              stats?.topIncidents?.map((incident: any) => (
                <Link
                  key={incident.id}
                  href={`/incidents/${incident.id}`}
                  className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`badge ${SEVERITY_COLORS[incident.severity as keyof typeof SEVERITY_COLORS]}`}>
                        {incident.severity}
                      </span>
                      <span className={`badge ${STATUS_COLORS[incident.status]}`}>
                        {incident.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="font-medium text-gray-900 truncate">{incident.title}</p>
                    <p className="text-sm text-gray-500 truncate">{incident.address}</p>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-primary-600">{incident.reportCount}</div>
                      <div className="text-xs text-gray-400">reports</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Important note about human approval */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-900">Human Approval Required</h3>
              <p className="text-sm text-amber-700 mt-1">
                All status changes — especially marking incidents RESOLVED or CLOSED — require
                manual officer action. No incident is ever auto-closed without officer sign-off.
                Citizens may dispute resolutions within 7 days.
              </p>
            </div>
          </div>
        </div>

        {/* Feature shortcuts */}
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/predictions"
            className="card hover:shadow-md transition-all group border border-purple-100 bg-purple-50 cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform text-2xl">
                🔮
              </div>
              <div>
                <div className="font-semibold text-purple-900">Predictive Forecast</div>
                <div className="text-xs text-purple-600 mt-0.5">AI hotspot predictions · next 30 days</div>
              </div>
            </div>
          </Link>

          <Link href="/scorecard"
            className="card hover:shadow-md transition-all group border border-yellow-100 bg-yellow-50 cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform text-2xl">
                🏆
              </div>
              <div>
                <div className="font-semibold text-yellow-900">Accountability Scorecard</div>
                <div className="text-xs text-yellow-600 mt-0.5">Department SLA rankings · public</div>
              </div>
            </div>
          </Link>

          <Link href="/api/agent/escalate" target="_blank"
            className="card hover:shadow-md transition-all group border border-red-100 bg-red-50 cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform text-2xl">
                ⚡
              </div>
              <div>
                <div className="font-semibold text-red-900">Run Escalation Agent</div>
                <div className="text-xs text-red-600 mt-0.5">Trigger AI auto-escalation now</div>
              </div>
            </div>
          </Link>
        </div>

        {/* New feature links */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/predictions"
            className="card hover:shadow-md transition-all group border border-purple-100 bg-purple-50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-2xl">🔮</span>
              </div>
              <div>
                <div className="font-semibold text-purple-900">Predictive Forecast</div>
                <div className="text-sm text-purple-600">AI hotspot predictions for next 30 days</div>
              </div>
            </div>
          </Link>

          <Link href="/scorecard"
            className="card hover:shadow-md transition-all group border border-yellow-100 bg-yellow-50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-2xl">🏆</span>
              </div>
              <div>
                <div className="font-semibold text-yellow-900">Accountability Scorecard</div>
                <div className="text-sm text-yellow-600">Department SLA rankings — public</div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
