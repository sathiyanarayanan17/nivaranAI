'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ArrowLeft, List, Map, SlidersHorizontal } from 'lucide-react'
import { CATEGORY_LABELS, SEVERITY_COLORS, STATUS_COLORS } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

const IncidentMap = dynamic(() => import('@/components/map/IncidentMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center">
      <p className="text-white/30 text-sm font-body">Loading map...</p>
    </div>
  ),
})

type ViewMode = 'map' | 'list'

interface Incident {
  id: string; title: string; category: string; status: string
  severity: string; lat: number; lng: number; address: string
  reportCount: number; createdAt: string; department?: { name: string }
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<ViewMode>('map')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => { fetchIncidents() }, [category, status])

  const fetchIncidents = async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams()
      if (category) p.set('category', category)
      if (status)   p.set('status', status)
      p.set('city', 'Bhubaneswar')
      const res = await fetch(`/api/incidents?${p}`)
      const data = await res.json()
      setIncidents(data.incidents ?? [])
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen font-body flex flex-col">
      {/* Header */}
      <div className="glass-nav">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-white/40 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-display font-bold text-white">Community Incidents</h1>
              <p className="text-xs text-white/35">{incidents.length} active</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setView('map')}
              className={`p-2 rounded-xl transition-colors ${view === 'map' ? 'bg-brand-500/20 text-brand-300' : 'text-white/40 hover:text-white'}`}>
              <Map className="w-5 h-5" />
            </button>
            <button onClick={() => setView('list')}
              className={`p-2 rounded-xl transition-colors ${view === 'list' ? 'bg-brand-500/20 text-brand-300' : 'text-white/40 hover:text-white'}`}>
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="max-w-7xl mx-auto px-4 pb-3 flex gap-3 overflow-x-auto">
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="text-sm bg-white/5 border border-white/10 text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-brand-500/50">
            <option value="">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}
            className="text-sm bg-white/5 border border-white/10 text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-brand-500/50">
            <option value="">All Status</option>
            {['OPEN','IN_PROGRESS','RESOLVED','DISPUTED','ESCALATED'].map(s => (
              <option key={s} value={s}>{s.replace('_',' ')}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 pt-28 pb-6">
        {view === 'map' ? (
          <div className="h-[calc(100vh-180px)]">
            <IncidentMap incidents={incidents} />
          </div>
        ) : (
          <div className="space-y-3 mt-2">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="card"><div className="skeleton h-5 w-3/4 mb-2" /><div className="skeleton h-4 w-1/2" /></div>
              ))
            ) : incidents.length === 0 ? (
              <div className="card text-center py-16">
                <p className="text-white/40 font-body mb-4">No incidents found.</p>
                <Link href="/report" className="btn-primary text-sm py-2.5 px-6">Report a Problem</Link>
              </div>
            ) : (
              incidents.map((inc) => (
                <Link key={inc.id} href={`/incidents/${inc.id}`}>
                  <div className="card hover:border-brand-500/30 hover:bg-white/8 transition-all cursor-pointer group">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={SEVERITY_COLORS[inc.severity] ?? 'badge'}>{inc.severity}</span>
                          <span className={STATUS_COLORS[inc.status]  ?? 'badge'}>{inc.status.replace('_',' ')}</span>
                          <span className="text-xs text-white/35 font-body">{CATEGORY_LABELS[inc.category] ?? inc.category}</span>
                        </div>
                        <h3 className="font-display font-bold text-white truncate group-hover:text-brand-300 transition-colors">{inc.title}</h3>
                        <p className="text-sm text-white/35 truncate mt-1 font-body">{inc.address}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-display text-2xl font-black text-brand-400">{inc.reportCount}</div>
                        <div className="text-xs text-white/30 font-body">reports</div>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-white/25 font-body">
                      <span>{inc.department?.name ?? 'Routing...'}</span>
                      <span>{formatDistanceToNow(new Date(inc.createdAt), { addSuffix: true })}</span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
