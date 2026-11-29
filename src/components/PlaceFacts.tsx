import { CalendarX, ChefHat, ChevronRight, Wallet } from 'lucide-react'
import { dishesFor } from '../data/dishes'
import type { Place } from '../data/types'
import { href } from '../lib/router'

export function PlaceFacts({ place }: { place: Place }) {
  const rows = [
    { icon: CalendarX, label: '휴무', value: place.closed },
    { icon: Wallet, label: '가격', value: place.price },
    { icon: ChefHat, label: '추천', value: place.mustTry },
  ].filter((r) => r.value)
  if (!rows.length) return null
  return (
    <div className="mt-3 grid gap-1.5 rounded-md bg-sunken px-3 py-2.5 text-[13px]">
      {rows.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-start gap-2">
          <Icon className="mt-0.5 size-3.5 shrink-0 text-muted" />
          <span className="w-8 shrink-0 text-muted">{label}</span>
          <span className="font-semibold text-ink-2">{value}</span>
        </div>
      ))}
    </div>
  )
}

export function PlaceTags({ place }: { place: Place }) {
  if (!place.kind && !place.reserve) return null
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {place.kind && <span className="inline-flex h-6 items-center rounded-lg bg-sunken px-2 text-xs font-semibold text-ink-2">{place.kind}</span>}
      {place.reserve && <span className="inline-flex h-6 items-center rounded-lg bg-warn-bg px-2 text-xs font-bold text-warn">예약 권장</span>}
    </div>
  )
}

export function DishLinks({ place }: { place: Place }) {
  const list = dishesFor(place)
  if (!list.length) return null
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {list.map((d) => (
        <a key={d.id} href={href('food', d.id)} className="inline-flex h-7 items-center gap-1 rounded-full bg-surface pr-2 pl-2.5 text-xs font-semibold text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)]">
          {d.name} 알아보기<ChevronRight className="size-3.5 text-muted" />
        </a>
      ))}
    </div>
  )
}

export function Stops({ place }: { place: Place }) {
  if (!place.stops?.length) return null
  return (
    <ol className="mt-3 grid gap-2.5">
      {place.stops.map((s, i) => (
        <li key={s.name} className="flex gap-2.5">
          <span className="tnum grid size-[22px] shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">{i + 1}</span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold">{s.name}</div>
            {s.note && <div className="text-xs text-muted">{s.note}</div>}
          </div>
        </li>
      ))}
    </ol>
  )
}
