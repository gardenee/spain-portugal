import { useMemo } from 'react'
import { cityById } from '../data/cities'
import type { CityId, Place } from '../data/types'
import { addDays, dateRange, fmtMD } from './date'
import { closedOn, distanceKm } from './places'
import { getEntries, newId, put, remove, useEntries } from './store'
import { showToast } from './toast'
import { itemsOn, type DayItem } from './trip'

export interface PlanItem {
  placeId: string
  date: string
  order: number
}

export type DayEntry =
  | { key: string; type: 'booking'; order: number; item: DayItem }
  | { key: string; type: 'place'; order: number; id: string; plan: PlanItem; place: Place }

const STEP = 1000

export function usePlan(): Record<string, PlanItem> {
  return useEntries<PlanItem>('plan')
}

export function dayEntries(date: string, plan: Record<string, PlanItem>, placeById: Record<string, Place>): DayEntry[] {
  const bookings: DayEntry[] = itemsOn(date).map((item, i) => ({ key: `b-${item.type}-${item.booking.id}`, type: 'booking', order: (i + 1) * STEP, item }))
  const placed: DayEntry[] = Object.entries(plan)
    .filter(([, p]) => p.date === date && placeById[p.placeId])
    .map(([id, p]) => ({ key: `p-${id}`, type: 'place', order: p.order, id, plan: p, place: placeById[p.placeId] }))
  return [...bookings, ...placed].sort((a, b) => a.order - b.order || (a.type === 'booking' ? -1 : 1))
}

export function useDayEntries(date: string, plan: Record<string, PlanItem>, placeById: Record<string, Place>) {
  return useMemo(() => dayEntries(date, plan, placeById), [date, plan, placeById])
}

function endOrder(date: string): number {
  const plan = getEntries<PlanItem>('plan')
  const orders = [itemsOn(date).length * STEP, ...Object.values(plan).filter((p) => p.date === date).map((p) => p.order)]
  return Math.max(...orders) + STEP
}

export function addToDay(placeId: string, date: string) {
  put<PlanItem>('plan', newId(), { placeId, date, order: endOrder(date) })
}

export function moveToDay(id: string, item: PlanItem, date: string) {
  put<PlanItem>('plan', id, { ...item, date, order: endOrder(date) })
  showToast(`${fmtMD(date)}로 옮겼어요`)
}

export function removeFromDay(id: string, item: PlanItem, name: string) {
  remove('plan', id)
  showToast(`${name}을(를) 일정에서 뺐어요`, { label: '되돌리기', run: () => put<PlanItem>('plan', id, item) })
}

export function reorder(entries: DayEntry[], fromKey: string, toKey: string) {
  const from = entries.findIndex((e) => e.key === fromKey)
  const to = entries.findIndex((e) => e.key === toKey)
  const moved = entries[from]
  if (from < 0 || to < 0 || from === to || moved.type !== 'place') return
  const rest = entries.filter((e) => e.key !== fromKey)
  const prev = rest[to - 1]
  const next = rest[to]
  const order = prev && next ? (prev.order + next.order) / 2 : prev ? prev.order + STEP : next ? next.order - STEP : STEP
  put<PlanItem>('plan', moved.id, { ...moved.plan, order })
}

export function latlngOf(entry: DayEntry, placeById: Record<string, Place>): Place['latlng'] | undefined {
  if (entry.type === 'place') return entry.place.latlng
  const b = entry.item.booking
  if (b.status === 'tbd') return undefined
  return b.placeId && !b.fromPlaceId ? placeById[b.placeId]?.latlng : undefined
}

export function legLabel(a: Place['latlng'], b: Place['latlng']): { walk: boolean; text: string } {
  const km = distanceKm(a, b)
  if (km > 2) return { walk: false, text: `멀어요, ${km.toFixed(1)}km` }
  return { walk: true, text: `걸어서 ${Math.max(1, Math.round((km * 1.25 * 1000) / 75))}분` }
}

export { closedOn }

export function stayDates(cityId: CityId): string[] {
  const c = cityById[cityId]
  return dateRange(c.checkIn, addDays(c.checkOut, -1))
}
