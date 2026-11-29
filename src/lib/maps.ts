import type { Place } from '../data/types'

export function mapsSearchUrl(place: Place): string {
  const query = [place.nameLocal ?? place.name, place.address].filter(Boolean).join(', ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

export function mapsDirectionsUrl(to: Place, from?: Place): string {
  const dest = `${to.latlng[0]},${to.latlng[1]}`
  const origin = from ? `&origin=${from.latlng[0]},${from.latlng[1]}` : ''
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}${origin}&travelmode=transit`
}

export function runRouteUrl(place: Place): string {
  if (!place.path || place.path.length < 2) return mapsSearchUrl(place)
  const pts = place.path
  const step = Math.max(1, Math.floor(pts.length / 8))
  const mids = pts.slice(1, -1).filter((_, i) => i % step === 0).map((p) => `${p[0]},${p[1]}`)
  const [o, d] = [pts[0], pts[pts.length - 1]]
  return `https://www.google.com/maps/dir/?api=1&origin=${o[0]},${o[1]}&destination=${d[0]},${d[1]}&waypoints=${mids.join('|')}&travelmode=walking`
}
