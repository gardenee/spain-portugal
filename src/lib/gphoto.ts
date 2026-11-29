import { useEffect, useState } from 'react'
import { cityById } from '../data/cities'
import type { Place } from '../data/types'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
const CACHE_KEY = 'hm:gphoto'
const TTL = 24 * 60 * 60 * 1000

export interface PlacePhoto {
  uri: string
  author?: string
}

type Cache = Record<string, PlacePhoto & { at: number }>

function readCache(): Cache {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') as Cache
  } catch {
    return {}
  }
}

function writeCache(id: string, photo: PlacePhoto) {
  try {
    const cache = readCache()
    cache[id] = { ...photo, at: Date.now() }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    /* storage unavailable */
  }
}

function cached(id: string): PlacePhoto | undefined {
  const hit = readCache()[id]
  return hit && Date.now() - hit.at < TTL ? hit : undefined
}

const inflight = new Map<string, Promise<PlacePhoto | null>>()

async function fetchPhoto(place: Place): Promise<PlacePhoto | null> {
  const query = [place.nameLocal ?? place.name, place.address ?? cityById[place.cityId]?.nameLocal].filter(Boolean).join(', ')
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': API_KEY!, 'X-Goog-FieldMask': 'places.photos.name,places.photos.authorAttributions' },
    body: JSON.stringify({ textQuery: query, maxResultCount: 1 }),
  })
  const data = (await res.json()) as { places?: { photos?: { name: string; authorAttributions?: { displayName?: string }[] }[] }[] }
  const photo = data.places?.[0]?.photos?.[0]
  if (!photo) return null
  const media = await fetch(`https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=900&skipHttpRedirect=true&key=${API_KEY}`)
  const { photoUri } = (await media.json()) as { photoUri?: string }
  if (!photoUri) return null
  const result = { uri: photoUri, author: photo.authorAttributions?.[0]?.displayName }
  writeCache(place.id, result)
  return result
}

export function usePlacePhoto(place?: Place): PlacePhoto | undefined {
  const [photo, setPhoto] = useState<PlacePhoto | undefined>(() => (place ? cached(place.id) : undefined))

  useEffect(() => {
    if (!place || !API_KEY || !navigator.onLine) return
    if (cached(place.id)) return
    let alive = true
    if (!inflight.has(place.id)) inflight.set(place.id, fetchPhoto(place).catch(() => null))
    inflight.get(place.id)!.then((p) => alive && setPhoto(p ?? undefined))
    return () => {
      alive = false
    }
  }, [place])

  return photo
}
