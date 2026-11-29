import type { LatLng, Place } from '../../data/types'
import { CATEGORY } from '../meta'

export interface MapCanvasProps {
  places: Place[]
  selectedId?: string
  onSelect: (id: string) => void
  center: LatLng
  zoom: number
  panelOpen: boolean
  detailOpen?: boolean
}

export function viewShift(panelOpen: boolean, detailOpen = false): [number, number] {
  if (window.innerWidth >= 1024) return [-((panelOpen ? 200 : 0) + (detailOpen ? 188 : 0)), 0]
  return panelOpen ? [0, window.innerHeight * 0.2] : [0, 0]
}

export const RUN_COLOR = '#2F8A5B'

export const lineColor = (p: Place) => (p.category === 'run' ? RUN_COLOR : CATEGORY[p.category].color)
