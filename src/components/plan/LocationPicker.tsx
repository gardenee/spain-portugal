import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { LatLng, PlaceCategory } from '../../data/types'
import { Pin } from '../map/Pin'

function Events({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick([+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)]) })
  return null
}

function Follow({ at }: { at: LatLng }) {
  const map = useMap()
  useEffect(() => {
    map.setView(at, Math.max(map.getZoom(), 16))
  }, [map, at])
  return null
}

export default function LocationPicker({ value, center, category, onChange }: { value?: LatLng; center: LatLng; category: PlaceCategory; onChange: (p: LatLng) => void }) {
  const icon = L.divIcon({ html: renderToStaticMarkup(<Pin category={category} selected />), className: 'pin-wrap', iconSize: [42, 42], iconAnchor: [6, 44] })
  return (
    <MapContainer center={value ?? center} zoom={value ? 16 : 14} zoomControl={false} attributionControl={false} className="size-full">
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
      <Events onPick={onChange} />
      {value && <Follow at={value} />}
      {value && <Marker position={value} icon={icon} />}
    </MapContainer>
  )
}
