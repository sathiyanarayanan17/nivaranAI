'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { useRouter } from 'next/navigation'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, CATEGORY_LABELS } from '@/lib/constants'
import 'leaflet/dist/leaflet.css'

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
}

interface Props {
  incidents: Incident[]
  centerLat?: number
  centerLng?: number
}

function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'CRITICAL': return '#dc2626'
    case 'HIGH': return '#ea580c'
    case 'MEDIUM': return '#d97706'
    case 'LOW': return '#16a34a'
    default: return '#6366f1'
  }
}

function getStatusOpacity(status: string): number {
  switch (status) {
    case 'CLOSED': return 0.3
    case 'RESOLVED': return 0.5
    default: return 0.9
  }
}

// Radius scales with report count — more reports = bigger circle
function getRadius(reportCount: number): number {
  return Math.min(8 + reportCount * 1.5, 30)
}

export default function IncidentMap({ incidents, centerLat, centerLng }: Props) {
  const router = useRouter()
  const center: [number, number] = [
    centerLat ?? DEFAULT_MAP_CENTER.lat,
    centerLng ?? DEFAULT_MAP_CENTER.lng,
  ]

  return (
    <MapContainer
      center={center}
      zoom={DEFAULT_MAP_ZOOM}
      style={{ height: '100%', width: '100%', borderRadius: '1rem' }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {incidents.map((incident) => (
        <CircleMarker
          key={incident.id}
          center={[incident.lat, incident.lng]}
          radius={getRadius(incident.reportCount)}
          pathOptions={{
            color: getSeverityColor(incident.severity),
            fillColor: getSeverityColor(incident.severity),
            fillOpacity: getStatusOpacity(incident.status),
            weight: 2,
          }}
          eventHandlers={{
            click: () => router.push(`/incidents/${incident.id}`),
          }}
        >
          <Popup>
            <div className="text-sm min-w-[180px]">
              <div className="font-semibold text-gray-900 mb-1">{incident.title}</div>
              <div className="text-gray-500 text-xs mb-2">{incident.address}</div>
              <div className="flex items-center justify-between">
                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                  {CATEGORY_LABELS[incident.category as keyof typeof CATEGORY_LABELS]}
                </span>
                <span className="font-bold text-primary-600 text-xs">
                  {incident.reportCount} reports
                </span>
              </div>
              <button
                onClick={() => router.push(`/incidents/${incident.id}`)}
                className="mt-2 w-full text-xs bg-primary-600 text-white py-1.5 rounded-lg font-medium"
              >
                View Details →
              </button>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
