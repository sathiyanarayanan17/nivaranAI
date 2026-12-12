'use client'

import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, CATEGORY_LABELS } from '@/lib/constants'
import 'leaflet/dist/leaflet.css'

interface Hotspot {
  lat: number
  lng: number
  category: string
  address: string
  predictedSeverity: string
  confidence: number
  recurrenceCount: number
  wardPattern: string
  reasoning: string
}

interface Props {
  hotspots: Hotspot[]
  onSelect?: (hotspot: Hotspot) => void
}

function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.85) return '#7c3aed' // purple - high confidence
  if (confidence >= 0.70) return '#d97706' // amber - medium
  return '#6b7280'                          // gray - low
}

export default function PredictionMap({ hotspots, onSelect }: Props) {
  return (
    <MapContainer
      center={[DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng]}
      zoom={DEFAULT_MAP_ZOOM}
      style={{ height: '100%', width: '100%', borderRadius: '1rem' }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {hotspots.map((hotspot, i) => (
        <CircleMarker
          key={i}
          center={[hotspot.lat, hotspot.lng]}
          radius={12 + hotspot.recurrenceCount * 2}
          pathOptions={{
            color: getConfidenceColor(hotspot.confidence),
            fillColor: getConfidenceColor(hotspot.confidence),
            fillOpacity: 0.3,
            weight: 2,
            dashArray: '6 3', // dashed = predicted, not confirmed
          }}
          eventHandlers={{ click: () => onSelect?.(hotspot) }}
        >
          <Popup>
            <div className="text-sm min-w-[200px]">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-purple-600 font-bold text-xs">🔮 PREDICTED</span>
              </div>
              <div className="font-semibold text-gray-900 mb-1">{hotspot.wardPattern}</div>
              <div className="text-gray-500 text-xs mb-2">{hotspot.address}</div>
              <div className="flex justify-between text-xs">
                <span>{CATEGORY_LABELS[hotspot.category] ?? hotspot.category}</span>
                <span className="font-bold text-purple-600">{Math.round(hotspot.confidence * 100)}% likely</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {hotspot.recurrenceCount}x historical recurrence
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
