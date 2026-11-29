import { useMemo } from 'react'
import { placeById as basePlaceById, places as basePlaces } from '../data/places'
import type { Place } from '../data/types'
import { holidayOn } from '../data/holidays'
import { getEntries, newId, put, remove, useEntries } from './store'

export function useAllPlaces(): Place[] {
  const custom = useEntries<Place>('place')
  return useMemo(() => [...basePlaces, ...Object.values(custom)], [custom])
}

export function usePlaceById(): Record<string, Place> {
  const custom = useEntries<Place>('place')
  return useMemo(() => ({ ...basePlaceById, ...custom }), [custom])
}

export function getPlace(id: string): Place | undefined {
  return basePlaceById[id] ?? getEntries<Place>('place')[id]
}

export function savePlace(place: Omit<Place, 'id'> & { id?: string }): Place {
  const saved = { ...place, id: place.id ?? `my-${newId()}`, custom: true } as Place
  put('place', saved.id, saved)
  return saved
}

export function deletePlace(id: string) {
  remove('place', id)
  for (const [planId, p] of Object.entries(getEntries<{ placeId: string }>('plan'))) if (p.placeId === id) remove('plan', planId)
}

export function distanceKm(a: Place['latlng'], b: Place['latlng']) {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// 휴무 문구를 그날 요일, 날짜와 맞춰 봐요. "화요일과 토요일에만 열림"처럼 여는 날만 적힌 경우도 처리해요.
export function closedOn(place: Place, date: string): boolean {
  const text = place.closed
  if (!text || text.includes('연중무휴')) return false
  const d = new Date(`${date}T00:00:00`)
  const day = `${WEEKDAYS[d.getDay()]}요일`
  const md = `${d.getMonth() + 1}월 ${d.getDate()}일`
  const holiday = !!holidayOn(date, place.cityId) && text.includes('공휴일')
  if (text.includes('에만 열')) return !(text.includes(day) || holiday)
  if (!/휴무|휴관|닫/.test(text)) return false
  return text.includes(day) || text.includes(md) || holiday
}
