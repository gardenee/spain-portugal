import { Footprints, TramFront } from 'lucide-react'
import { lazy, Suspense, type ReactNode } from 'react'
import type { Place } from '../../data/types'
import { href } from '../../lib/router'
import { usePlaceById } from '../../lib/places'
import { latlngOf, legLabel, useDayEntries, usePlan } from '../../lib/plan'
import type { DayItem } from '../../lib/trip'
import { PlaceBody, PlaceTile } from './PlaceLine'

const DayPlanEditor = lazy(() => import('./DayPlanEditor'))

function LegRow({ from, to }: { from?: Place['latlng']; to?: Place['latlng'] }) {
  if (!from || !to) return <div className="h-2" />
  const { walk, text } = legLabel(from, to)
  const Icon = walk ? Footprints : TramFront
  return (
    <div className="flex items-center gap-1.5 py-1 pl-8 text-xs font-semibold text-muted">
      <span className="mr-1.5 h-3.5 w-0.5 rounded-full bg-line-strong" />
      <Icon className="size-3.5" />
      {text}
    </div>
  )
}

export function DayPlan({ date, editing, renderBooking, bookingTitle, skipStay }: { date: string; editing: boolean; renderBooking: (item: DayItem) => ReactNode; bookingTitle: (item: DayItem) => string; skipStay?: boolean }) {
  const placeById = usePlaceById()
  const plan = usePlan()
  const all = useDayEntries(date, plan, placeById)
  const entries = skipStay ? all.filter((e) => e.type === 'place' || e.item.type === 'event' || e.item.type === 'arrive') : all

  if (editing) {
    return (
      <Suspense fallback={null}>
        <DayPlanEditor date={date} entries={entries} bookingTitle={bookingTitle} />
      </Suspense>
    )
  }

  return (
    <div>
      {entries.map((e, i) => (
        <div key={e.key}>
          {i > 0 && <LegRow from={latlngOf(entries[i - 1], placeById)} to={latlngOf(e, placeById)} />}
          {e.type === 'booking' ? (
            renderBooking(e.item)
          ) : (
            <a href={href('map', e.place.id)} className="flex items-center gap-3 rounded-lg bg-surface px-3.5 py-3 shadow-1">
              <PlaceTile place={e.place} />
              <PlaceBody place={e.place} date={date} />
            </a>
          )}
        </div>
      ))}
    </div>
  )
}
