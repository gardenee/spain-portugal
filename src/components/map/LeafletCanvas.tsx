import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import type { LatLng, PlaceCategory } from '../../data/types'
import { Pin } from './Pin'
import { lineColor, viewShift, type MapCanvasProps } from './types'

const iconCache = new Map<string, L.DivIcon>()
function pinIcon(category: PlaceCategory, selected: boolean) {
  const key = `${category}-${selected}`
  if (!iconCache.has(key)) {
    const s = selected || category === 'stay' ? 42 : 32
    const html = renderToStaticMarkup(<Pin category={category} selected={selected} />)
    iconCache.set(key, L.divIcon({ html, className: 'pin-wrap', iconSize: [s, s], iconAnchor: [s * 0.15, s * 1.05] }))
  }
  return iconCache.get(key)!
}

function View({ center, zoom, panelOpen, detailOpen }: { center: LatLng; zoom: number; panelOpen: boolean; detailOpen?: boolean }) {
  const map = useMap()
  const first = useRef(true)
  useEffect(() => {
    map.invalidateSize()
    const target = map.unproject(map.project(center, zoom).add(viewShift(panelOpen, detailOpen)), zoom)
    if (first.current) {
      first.current = false
      map.setView(target, zoom, { animate: false })
    } else {
      map.flyTo(target, zoom, { duration: 0.6 })
    }
  }, [map, center, zoom, panelOpen, detailOpen])
  return null
}

export default function LeafletCanvas({ places, selectedId, onSelect, center, zoom, panelOpen, detailOpen }: MapCanvasProps) {
  return (
    <MapContainer center={center} zoom={zoom} zoomControl={false} className="absolute inset-0 z-0">
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" maxZoom={19} />
      <View center={center} zoom={zoom} panelOpen={panelOpen} detailOpen={detailOpen} />
      {places.filter((p) => p.path).map((p) => (
        <Polyline
          key={`r-${p.id}`}
          positions={p.path!}
          pathOptions={{ color: lineColor(p), weight: p.id === selectedId ? 6 : 4, opacity: p.id === selectedId ? 0.95 : 0.6, lineCap: 'round' }}
          eventHandlers={{ click: () => onSelect(p.id) }}
        />
      ))}
      {places.map((p) => (
        <Marker key={p.id} position={p.latlng} icon={pinIcon(p.category, p.id === selectedId)} zIndexOffset={p.id === selectedId ? 1000 : 0} eventHandlers={{ click: () => onSelect(p.id) }} />
      ))}
    </MapContainer>
  )
}
