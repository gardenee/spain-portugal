import { AdvancedMarker, APILoadingStatus, APIProvider, Map, Polyline, useApiLoadingStatus, useMap } from '@vis.gl/react-google-maps'
import { useEffect, type ReactNode } from 'react'
import type { LatLng } from '../../data/types'
import { Pin } from './Pin'
import { lineColor, viewShift, type MapCanvasProps } from './types'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
const MAP_ID = (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined) || 'DEMO_MAP_ID'

export const hasGoogleKey = !!API_KEY

const toLL = ([lat, lng]: LatLng) => ({ lat, lng })

function View({ center, zoom, panelOpen, detailOpen }: { center: LatLng; zoom: number; panelOpen: boolean; detailOpen?: boolean }) {
  const map = useMap()
  useEffect(() => {
    if (!map) return
    map.setZoom(zoom)
    map.setCenter(toLL(center))
    const [x, y] = viewShift(panelOpen, detailOpen)
    if (!x && !y) return
    const listener = map.addListener('idle', () => {
      listener.remove()
      map.panBy(x, y)
    })
    return () => listener.remove()
  }, [map, center, zoom, panelOpen, detailOpen])
  return null
}

function Status({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const status = useApiLoadingStatus()
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) return fallback
  return children
}

export default function GoogleCanvas({ places, selectedId, onSelect, center, zoom, panelOpen, detailOpen, fallback }: MapCanvasProps & { fallback: ReactNode }) {
  return (
    <APIProvider apiKey={API_KEY!} language="ko" region="KR">
      <Status fallback={fallback}>
        <Map
          mapId={MAP_ID}
          defaultCenter={toLL(center)}
          defaultZoom={zoom}
          disableDefaultUI
          clickableIcons={false}
          gestureHandling="greedy"
          className="absolute inset-0 z-0"
        >
          <View center={center} zoom={zoom} panelOpen={panelOpen} detailOpen={detailOpen} />
          {places.filter((p) => p.path).map((p) => (
            <Polyline
              key={`r-${p.id}`}
              path={p.path!.map(toLL)}
              strokeColor={lineColor(p)}
              strokeWeight={p.id === selectedId ? 6 : 4}
              strokeOpacity={p.id === selectedId ? 0.95 : 0.6}
              onClick={() => onSelect(p.id)}
            />
          ))}
          {places.map((p) => (
            <AdvancedMarker
              key={p.id}
              position={toLL(p.latlng)}
              anchorPoint={['15%', '105%']}
              zIndex={p.id === selectedId ? 1000 : undefined}
              onClick={() => onSelect(p.id)}
            >
              <Pin category={p.category} selected={p.id === selectedId} />
            </AdvancedMarker>
          ))}
        </Map>
      </Status>
    </APIProvider>
  )
}
