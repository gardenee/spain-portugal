import type { LatLng } from '../../data/types'

export function distKm(a: LatLng, b: LatLng) {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export function cumulative(path: LatLng[]) {
  const out = [0]
  for (let i = 1; i < path.length; i++) out.push(out[i - 1] + distKm(path[i - 1], path[i]))
  return out
}

export function kmAlong(path: LatLng[], point: LatLng) {
  const cum = cumulative(path)
  let best = 0
  for (let i = 1; i < path.length; i++) if (distKm(path[i], point) < distKm(path[best], point)) best = i
  return cum[best]
}

export function pointAt(path: LatLng[], km: number): LatLng {
  let acc = 0
  for (let i = 1; i < path.length; i++) {
    const d = distKm(path[i - 1], path[i])
    if (acc + d >= km) {
      const t = (km - acc) / d
      return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t]
    }
    acc += d
  }
  return path[path.length - 1]
}

export function pace(seconds: number, km: number) {
  if (!seconds || !km) return ''
  const per = seconds / km
  return `${Math.floor(per / 60)}'${String(Math.round(per % 60)).padStart(2, '0')}"`
}

export function duration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`
}
