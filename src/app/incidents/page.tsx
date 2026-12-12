'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ArrowLeft, List, Map, Filter } from 'lucide-react'
import { CATEGORY_LABELS, SEVERITY_COLORS, STATUS_COLORS, CATEGORY_ICONS } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

// Dynamic import for Leaflet (SSR incompatible)
const IncidentMap = dynamic(() => import('@/components/map/IncidentMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gray-100 rounded-2xl flex items-center justify-center">
      <div className="text-gray-500">Loading map...</div>
    </div>
  ),
})

type ViewMode = 'map' | 'list'

interface Incident {
  id: string
  title: string
  category: string
  status: string
  severity: string
  lat: number
  lng: number
  address: string
  reportCount: number
  createdAt: string
  department?: { name: string }
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('map')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  useEffect(() => {
    fetchIncidents()
  }, [selectedCategory, selectedStatus])

  const fetchIncidents = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedCategory) params.set('category', selectedCategory)
      if (selectedStatus) params.set('status', selectedStatus)
      params.set('city', 'Bhubaneswar')

      const res = await fetch(`/api/incidents?${params}`)
      const data = await res.json()
      setIncidents(data.incidents ?? [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-gray-500 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-gray-900">Community Incidents</h1>
              <p className="text-xs text-gray-500">{incidents.length} active incidents</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('map')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'map' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <Map className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="max-w-7xl mx-auto px-4 pb-3 flex gap-3 overflow-x-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white"
          >
            <option value="">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white"
          >
            <option value="">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISPUTED">Disputed</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-4">
        {viewMode === 'map' ? (
          <div className="h-[calc(100vh-160px)]">
            <IncidentMap incidents={incidents} />
          </div>
        ) : (
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="card">
                  <div className="skeleton h-5 w-3/4 mb-2" />
                  <div className="skeleton h-4 w-1/2" />
                </div>
              ))
            ) : incidents.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500">No incidents found. Be the first to report one!</p>
                <Link href="/report" className="btn-primary mt-4 inline-block">
                  Report a Problem
                </Link>
              </div>
            ) : (
              incidents.map((incident) => (
                <Link key={incident.id} href={`/incidents/${incident.id}`}>
                  <div className="card hover:shadow-md transition-all cursor-pointer">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className={`badge ${SEVERITY_COLORS[incident.severity as keyof typeof SEVERITY_COLORS]}`}>
                            {incident.severity}
                          </span>
                          <span className={`badge ${STATUS_COLORS[incident.status]}`}>
                            {incident.status.replace('_', ' ')}
                          </span>
                          <span className="text-xs text-gray-500">
                            {CATEGORY_LABELS[incident.category as keyof typeof CATEGORY_LABELS]}
                          </span>
                        </div>
                        <h3 className="font-semibold text-gray-900 truncate">{incident.title}</h3>
                        <p className="text-sm text-gray-500 truncate mt-1">{incident.address}</p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl font-bold text-primary-600">{incident.reportCount}</div>
                        <div className="text-xs text-gray-500">reports</div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between text-xs text-gray-400">
                      <span>{incident.department?.name ?? 'Routing...'}</span>
                      <span>{formatDistanceToNow(new Date(incident.createdAt), { addSuffix: true })}</span>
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
