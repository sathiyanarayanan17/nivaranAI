'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import {
  CheckCircle, Clock, AlertTriangle, TrendingUp,
  MapPin, ArrowRight, Loader2, Zap, Trophy, Radar,
} from 'lucide-react'
import { CATEGORY_LABELS, SEVERITY_COLORS, STATUS_COLORS } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

const CHART_COLORS = ['#8b3dff','#06b6d4','#f59e0b','#22c55e','#ef4444','#ec4899']

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0f0a1e] border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-body shadow-xl">
      <p className="text-white/50 mb-1">{label}</p>
      <p className="font-bold text-brand-300">{payload[0]?.value}</p>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/stats').then(r => r.json()).then(d => { setStats(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-brand-400 mx-auto mb-3" />
          <p className="text-white/40 text-sm font-body">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const metricCards = [
    { label: 'Total Incidents',      value: stats?.totalIncidents ?? 0,      icon: MapPin,       color: 'text-electric-400', glow: 'bg-electric-500/10 border-electric-500/20' },
    { label: 'Resolved This Month',  value: stats?.resolvedThisMonth ?? 0,   icon: CheckCircle,  color: 'text-green-400',    glow: 'bg-green-500/10 border-green-500/20' },
    { label: 'Avg Resolution',       value: `${stats?.avgResolutionDays ?? 0}d`, icon: Clock,    color: 'text-brand-400',    glow: 'bg-brand-500/10 border-brand-500/20' },
    { label: 'Disputed',             value: stats?.disputedIncidents ?? 0,   icon: AlertTriangle,color: 'text-red-400',      glow: 'bg-red-500/10 border-red-500/20' },
  ]

  return (
    <div className="min-h-screen font-body">
      {/* Header */}
      <div className="glass-nav">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center">
                <span className="font-display font-black text-white text-sm">N</span>
              </div>
              <span className="font-display font-bold text-white">Nivaran AI</span>
            </Link>
            <span className="text-white/20">/</span>
            <span className="text-white/60 font-semibold text-sm">Officer Dashboard</span>
          </div>
          <Link href="/incidents" className="btn-primary text-sm py-2 px-5">View All</Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-24 pb-10 space-y-6">

        {/* Metric cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {metricCards.map((m) => {
            const Icon = m.icon
            return (
              <div key={m.label} className={`card border ${m.glow}`}>
                <Icon className={`w-6 h-6 ${m.color} mb-3`} />
                <div className="font-display text-3xl font-black text-white">{m.value}</div>
                <div className="text-white/40 text-sm mt-1 font-body">{m.label}</div>
              </div>
            )
          })}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="font-display font-bold text-white mb-5">Incidents by Category</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats?.incidentsByCategory?.map((c: any) => ({
                name: CATEGORY_LABELS[c.category]?.split(' ')[0] ?? c.category,
                count: c.count,
              })) ?? []}>
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'Plus Jakarta Sans' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#8b3dff" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="font-display font-bold text-white mb-5">Status Distribution</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={stats?.incidentsByStatus?.map((s: any) => ({ name: s.status, value: s.count })) ?? []}
                  cx="50%" cy="50%" outerRadius={75} dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={{ stroke: 'rgba(255,255,255,0.2)' }}>
                  {stats?.incidentsByStatus?.map((_: any, i: number) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top incidents */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-white">Requiring Attention</h2>
            <span className="text-xs text-white/30 font-body">Sorted by community report count</span>
          </div>
          <div className="space-y-3">
            {!stats?.topIncidents?.length ? (
              <div className="text-center py-8 text-white/30 text-sm font-body">No open incidents. Great work!</div>
            ) : (
              stats.topIncidents.map((inc: any) => (
                <Link key={inc.id} href={`/incidents/${inc.id}`}>
                  <div className="flex items-center justify-between p-4 bg-white/4 hover:bg-white/8 rounded-2xl transition-all group cursor-pointer border border-white/5 hover:border-brand-500/20">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={SEVERITY_COLORS[inc.severity] ?? 'badge'}>{inc.severity}</span>
                        <span className={STATUS_COLORS[inc.status] ?? 'badge'}>{inc.status.replace('_',' ')}</span>
                      </div>
                      <p className="font-display font-semibold text-white truncate">{inc.title}</p>
                      <p className="text-xs text-white/30 truncate mt-0.5 font-body">{inc.address}</p>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                      <div className="text-center">
                        <div className="font-display text-2xl font-black text-brand-400">{inc.reportCount}</div>
                        <div className="text-xs text-white/25 font-body">reports</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-brand-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Human approval notice */}
        <div className="rounded-3xl border border-saffron-500/25 bg-saffron-500/8 p-6 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-saffron-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display font-bold text-saffron-200 mb-1">Human Approval Required</h3>
            <p className="text-sm text-saffron-300/70 font-body leading-relaxed">
              All status changes, especially marking incidents RESOLVED or CLOSED, require
              manual officer action. No incident auto-closes without officer sign-off.
              Citizens can dispute resolutions within 7 days.
            </p>
          </div>
        </div>

        {/* Feature shortcuts */}
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/predictions"
            className="card border-brand-500/25 bg-brand-500/8 hover:bg-brand-500/15 hover:border-brand-500/40 transition-all group cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-500/20 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🔮</div>
              <div>
                <div className="font-display font-bold text-white">Predictive Forecast</div>
                <div className="text-xs text-white/40 mt-0.5 font-body">AI hotspot predictions</div>
              </div>
            </div>
          </Link>

          <Link href="/scorecard"
            className="card border-saffron-500/25 bg-saffron-500/8 hover:bg-saffron-500/15 hover:border-saffron-500/40 transition-all group cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-saffron-500/20 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🏆</div>
              <div>
                <div className="font-display font-bold text-white">Accountability Scorecard</div>
                <div className="text-xs text-white/40 mt-0.5 font-body">Department SLA grades</div>
              </div>
            </div>
          </Link>

          <Link href="/api/agent/escalate" target="_blank"
            className="card border-red-500/25 bg-red-500/8 hover:bg-red-500/15 hover:border-red-500/40 transition-all group cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">⚡</div>
              <div>
                <div className="font-display font-bold text-white">Run Escalation Agent</div>
                <div className="text-xs text-white/40 mt-0.5 font-body">Trigger AI auto-escalation</div>
              </div>
            </div>
          </Link>
        </div>

      </div>
    </div>
  )
}
