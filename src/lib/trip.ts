import { getBookings, type BookingView } from './bookings'
import { cities, cityOnNight, TRIP } from '../data/cities'
import type { Booking, BookingStatus, City, CityId } from '../data/types'
import { addDays, dateRange, diffDays } from './date'

export const tripDays = dateRange(TRIP.start, TRIP.end)

export type Phase = 'before' | 'during' | 'after'

export function phaseOf(today: string): Phase {
  if (today < TRIP.start) return 'before'
  if (today > TRIP.end) return 'after'
  return 'during'
}

export function dayNumber(date: string): number {
  return diffDays(TRIP.start, date) + 1
}

const dateOf = (dt: string) => dt.slice(0, 10)
const timeOf = (dt?: string) => (dt && dt.length > 10 ? dt.slice(11, 16) : undefined)

export type DayItemType = 'checkin' | 'checkout' | 'event' | 'arrive'

export interface DayItem {
  type: DayItemType
  booking: BookingView
  time?: string
}

export function itemsOn(date: string): DayItem[] {
  const out: DayItem[] = []
  for (const b of getBookings()) {
    if (b.kind === 'stay') {
      if (dateOf(b.start) === date) out.push({ type: 'checkin', booking: b, time: timeOf(b.start) })
      if (b.end && dateOf(b.end) === date) out.push({ type: 'checkout', booking: b, time: timeOf(b.end) })
      continue
    }
    if (dateOf(b.start) === date) out.push({ type: 'event', booking: b, time: timeOf(b.start) })
    else if (b.kind === 'flight' && b.end && dateOf(b.end) === date) out.push({ type: 'arrive', booking: b, time: timeOf(b.end) })
  }
  const order = (i: DayItem) => i.time ?? (i.type === 'event' ? '13:00' : '23:59')
  return out.sort((a, b) => order(a).localeCompare(order(b)))
}

export function stayOn(date: string): BookingView | undefined {
  return getBookings().find((b) => b.kind === 'stay' && dateOf(b.start) <= date && b.end && date < dateOf(b.end))
}

export interface CalendarEvent {
  icon: Booking['kind'] | 'arrive' | 'home'
  status: BookingStatus
  label: string
  bookingId: string
}

export function calendarEventsOn(date: string): CalendarEvent[] {
  return itemsOn(date)
    .filter((i) => i.type === 'event' || i.type === 'arrive')
    .filter((i) => i.booking.kind !== 'show')
    .map((i) => ({
      icon: i.type === 'arrive' ? (i.booking.id === 'flight-in' ? 'home' : 'arrive') : i.booking.id === 'flight-out' ? 'arrive' : i.booking.kind,
      status: i.booking.status,
      label: i.type === 'arrive' && i.booking.id === 'flight-in' ? '인천 도착' : i.booking.short,
      bookingId: i.booking.id,
    }))
}

export interface StaySpan {
  id: CityId | 'home'
  name: string
  from: number
  to: number
  nights?: number
}

export function staySpans(): StaySpan[] {
  const spans: StaySpan[] = cities.map((c) => ({
    id: c.id,
    name: c.name,
    from: diffDays(TRIP.calendarStart, c.checkIn),
    to: diffDays(TRIP.calendarStart, c.checkOut),
    nights: diffDays(c.checkIn, c.checkOut),
  }))
  const last = cities[cities.length - 1]
  spans.push({ id: 'home', name: '귀국', from: diffDays(TRIP.calendarStart, last.checkOut), to: diffDays(TRIP.calendarStart, TRIP.end) + 1 })
  return spans
}

export function calendarDates(): string[] {
  return dateRange(TRIP.calendarStart, addDays(TRIP.calendarStart, TRIP.calendarWeeks * 7 - 1))
}

export function cityOn(date: string): City | undefined {
  return cityOnNight(date) ?? cities.find((c) => c.checkOut === date)
}
