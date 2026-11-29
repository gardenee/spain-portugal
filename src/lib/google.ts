import type { LatLng, PlaceCategory } from '../data/types'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
const BASE = 'https://places.googleapis.com/v1'

export const hasPlacesApi = !!API_KEY

export interface Suggestion {
  placeId: string
  main: string
  secondary: string
}

export interface GooglePlace {
  name: string
  latlng: LatLng
  address?: string
  closed?: string
  price?: string
  category: PlaceCategory
  rating?: number
}

function headers(fieldMask?: string): HeadersInit {
  return { 'Content-Type': 'application/json', 'X-Goog-Api-Key': API_KEY!, ...(fieldMask ? { 'X-Goog-FieldMask': fieldMask } : {}) }
}

export function newSessionToken() {
  return crypto.randomUUID()
}

export async function autocomplete(input: string, near: LatLng, sessionToken: string): Promise<Suggestion[]> {
  const res = await fetch(`${BASE}/places:autocomplete`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      input,
      sessionToken,
      locationBias: { circle: { center: { latitude: near[0], longitude: near[1] }, radius: 30000 } },
    }),
  })
  const data = (await res.json()) as {
    suggestions?: { placePrediction?: { placeId: string; structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } } } }[]
  }
  return (data.suggestions ?? [])
    .map((s) => s.placePrediction)
    .filter((p) => !!p)
    .map((p) => ({ placeId: p.placeId, main: p.structuredFormat?.mainText?.text ?? '', secondary: p.structuredFormat?.secondaryText?.text ?? '' }))
}

const DAYS = ['일', '월', '화', '수', '목', '금', '토']
const PRICE: Record<string, string> = {
  PRICE_LEVEL_INEXPENSIVE: '€',
  PRICE_LEVEL_MODERATE: '€€',
  PRICE_LEVEL_EXPENSIVE: '€€€',
  PRICE_LEVEL_VERY_EXPENSIVE: '€€€€',
}
const FOOD_TYPES = ['restaurant', 'cafe', 'bar', 'bakery', 'food', 'meal_takeaway', 'ice_cream_shop', 'coffee_shop']

function closedFrom(periods?: { open?: { day: number } }[]): string | undefined {
  if (!periods?.length) return undefined
  const open = new Set(periods.map((p) => p.open?.day))
  const closed = DAYS.map((d, i) => (open.has(i) ? null : `${d}요일`)).filter(Boolean)
  if (!closed.length) return '연중무휴'
  return `${closed.join(', ')} 휴무`
}

export async function placeDetails(placeId: string, sessionToken?: string): Promise<GooglePlace> {
  const fields = 'displayName,formattedAddress,location,regularOpeningHours.periods,priceLevel,types,rating'
  const res = await fetch(`${BASE}/places/${placeId}${sessionToken ? `?sessionToken=${sessionToken}` : ''}`, { headers: headers(fields) })
  const p = (await res.json()) as {
    displayName?: { text: string }
    formattedAddress?: string
    location: { latitude: number; longitude: number }
    regularOpeningHours?: { periods?: { open?: { day: number } }[] }
    priceLevel?: string
    types?: string[]
    rating?: number
  }
  return {
    name: p.displayName?.text ?? '',
    latlng: [p.location.latitude, p.location.longitude],
    address: p.formattedAddress,
    closed: closedFrom(p.regularOpeningHours?.periods),
    price: p.priceLevel ? PRICE[p.priceLevel] : undefined,
    category: p.types?.some((t) => FOOD_TYPES.includes(t)) ? 'food' : 'sight',
    rating: p.rating,
  }
}

export async function findLocation(query: string, near: LatLng): Promise<{ latlng: LatLng; address?: string } | null> {
  const res = await fetch(`${BASE}/places:searchText`, {
    method: 'POST',
    headers: headers('places.location,places.formattedAddress'),
    body: JSON.stringify({ textQuery: query, maxResultCount: 1, locationBias: { circle: { center: { latitude: near[0], longitude: near[1] }, radius: 30000 } } }),
  })
  const data = (await res.json()) as { places?: { location: { latitude: number; longitude: number }; formattedAddress?: string }[] }
  const hit = data.places?.[0]
  return hit ? { latlng: [hit.location.latitude, hit.location.longitude], address: hit.formattedAddress } : null
}
