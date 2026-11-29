import { bookings as baseBookings } from '../data/bookings'
import type { Booking, BookingStatus, StayInfo, TrainInfo } from '../data/types'
import { hiddenIds } from './hidden'
import { getEntries, put, remove } from './store'

export interface BookingEdit {
  status?: BookingStatus
  date?: string
  time?: string
  ref?: string
  memo?: string
  flightCode?: string
  flightArrive?: string
  flightSeat?: string
  stay?: StayInfo
  train?: TrainEdit
}

export type TrainEdit = Pick<TrainInfo, 'operator' | 'number' | 'arrive' | 'carriage' | 'seats' | 'class'>

export interface BookingView extends Booking {
  ref?: string
  memo?: string
  userTime?: string
  edited: boolean
}

const KIND = 'booking'

function apply(b: Booking, e?: BookingEdit): BookingView {
  if (!e) return { ...b, edited: false }
  const date = e.date || b.start.slice(0, 10)
  const time = e.time ?? (b.start.length > 10 ? b.start.slice(11, 16) : '')
  return {
    ...b,
    status: e.status ?? b.status,
    start: time ? `${date}T${time}` : date,
    dateNote: e.date || e.time ? undefined : b.dateNote,
    ref: e.ref || undefined,
    memo: e.memo || undefined,
    userTime: e.time || undefined,
    end: e.flightArrive ? `${date}T${e.flightArrive}` : b.end,
    flight: b.flight && (e.flightCode || e.flightSeat) ? { ...b.flight, code: e.flightCode || b.flight.code, seat: e.flightSeat || b.flight.seat } : b.flight,
    stay: e.stay ? { ...b.stay, ...e.stay } : b.stay,
    train: b.train && e.train ? { ...b.train, ...e.train } : b.train,
    edited: true,
  }
}

function allBookings(): BookingView[] {
  const edits = getEntries<BookingEdit>(KIND)
  return baseBookings.map((b) => apply(b, edits[b.id])).sort((a, b) => a.start.localeCompare(b.start))
}

export function getBookings(): BookingView[] {
  const hidden = hiddenIds('booking')
  return allBookings().filter((b) => !hidden.has(b.id))
}

export function getHiddenBookings(): BookingView[] {
  const hidden = hiddenIds('booking')
  return allBookings().filter((b) => hidden.has(b.id))
}

export function getBooking(id: string): BookingView | undefined {
  return getBookings().find((b) => b.id === id)
}

export function getBookingEdit(id: string): BookingEdit {
  return getEntries<BookingEdit>(KIND)[id] ?? {}
}

export function saveBookingEdit(id: string, edit: BookingEdit) {
  const base = baseBookings.find((b) => b.id === id)
  const changed: BookingEdit = {}
  if (edit.status && edit.status !== base?.status) changed.status = edit.status
  if (edit.date) changed.date = edit.date
  if (edit.time !== undefined) changed.time = edit.time
  if (edit.ref) changed.ref = edit.ref
  if (edit.memo) changed.memo = edit.memo
  if (edit.flightCode && edit.flightCode !== base?.flight?.code) changed.flightCode = edit.flightCode
  if (edit.flightArrive) changed.flightArrive = edit.flightArrive
  if (edit.flightSeat && edit.flightSeat !== base?.flight?.seat) changed.flightSeat = edit.flightSeat
  if (edit.train) {
    const t = Object.fromEntries(Object.entries(edit.train).filter(([, v]) => v)) as TrainEdit
    if (Object.keys(t).length) changed.train = t
  }
  if (edit.stay && JSON.stringify(edit.stay) !== JSON.stringify(base?.stay ?? {})) changed.stay = edit.stay
  if (Object.keys(changed).length) put<BookingEdit>(KIND, id, changed)
  else remove(KIND, id)
}
