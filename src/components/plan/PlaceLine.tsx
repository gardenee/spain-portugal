import { CalendarX } from 'lucide-react'
import type { Place } from '../../data/types'
import { closedOn } from '../../lib/places'
import { CATEGORY } from '../meta'

export function PlaceTile({ place }: { place: Place }) {
  const { icon: Icon, color, tint } = CATEGORY[place.category]
  return <div className="grid size-[38px] shrink-0 place-items-center rounded-[12px]" style={{ background: tint, color }}><Icon className="size-[19px]" /></div>
}

export function PlaceBody({ place, date }: { place: Place; date: string }) {
  const closed = closedOn(place, date)
  const sub = [place.kind, place.price].filter(Boolean).join(', ') || place.note
  return (
    <div className="min-w-0 flex-1">
      <div className="truncate text-[15px] font-bold">{place.name}</div>
      {closed ? (
        <div className="mt-1 flex items-center gap-1 text-xs font-bold text-danger"><CalendarX className="size-[13px] shrink-0" />이날은 문을 닫아요 ({place.closed})</div>
      ) : (
        sub && <div className="mt-0.5 truncate text-xs text-muted">{sub}</div>
      )}
    </div>
  )
}
