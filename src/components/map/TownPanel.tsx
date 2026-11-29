import { Bus, CableCar, CalendarPlus, Footprints, Lightbulb, Map as MapIcon, Navigation, TrainFront, TramFront, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { Place } from '../../data/types'
import { townById, type StepMode } from '../../data/towns'
import { placeById } from '../../data/places'
import { fmtMD } from '../../lib/date'
import { mapsDirectionsUrl, mapsSearchUrl } from '../../lib/maps'
import { addToDay } from '../../lib/plan'
import { showToast } from '../../lib/toast'
import { CATEGORY } from '../meta'
import { Button, LinkButton } from '../ui'
import { PhotoStrip } from '../PhotoStrip'
import { PlaceHero } from '../PlaceHero'
import { DishLinks, PlaceFacts, PlaceTags } from '../PlaceFacts'
import { DatePickSheet } from '../plan/PlanSheets'

const STEP_ICON: Record<StepMode, LucideIcon> = { train: TrainFront, bus: Bus, cable: CableCar, walk: Footprints, metro: TramFront }

export function TownDetail({ place, framed }: { place: Place; framed?: boolean }) {
  const [picking, setPicking] = useState(false)
  return (
    <div className="bg-surface">
      <PlaceHero key={place.id} place={place} className="h-36" placeholder={framed} />
      <div className="p-4">
        <div className="text-lg font-bold">{place.name}</div>
        {place.nameLocal && <div className="mt-0.5 text-xs font-medium text-muted">{place.nameLocal}</div>}
        <PlaceTags place={place} />
        {place.note && <p className="mt-2.5 text-[13px] leading-relaxed text-ink-2">{place.note}</p>}
        <PlaceFacts place={place} />
        <DishLinks place={place} />
        <PhotoStrip key={place.id} owner={`place:${place.id}`} compact className="mt-3" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <LinkButton variant="dark" className="px-2" href={mapsDirectionsUrl(place)}><Navigation />길찾기</LinkButton>
          <LinkButton variant="soft" className="px-2" href={mapsSearchUrl(place)}><MapIcon />구글맵에서 보기</LinkButton>
        </div>
        {place.category !== 'transit' && <Button className="mt-2 w-full px-2" onClick={() => setPicking(true)}><CalendarPlus />일정에 넣기</Button>}
      </div>
      {picking && (
        <DatePickSheet
          place={place}
          title={`${place.name}, 언제 갈까요?`}
          onPick={(d) => { addToDay(place.id, d); showToast(`${fmtMD(d)}에 넣었어요`) }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  )
}

function PlaceList({ title, items, selectedId, onSelect }: { title: string; items: Place[]; selectedId?: string; onSelect: (id: string) => void }) {
  if (!items.length) return null
  return (
    <section>
      <div className="mb-1.5 flex items-baseline gap-1.5 px-1 text-[13px] font-bold text-ink-2">
        {title}<small className="text-xs font-semibold text-muted">{items.length}</small>
      </div>
      <div className="rounded-lg bg-surface p-1 shadow-1">
        {items.map((p) => {
          const meta = CATEGORY[p.category]
          const Icon = meta.icon
          const on = p.id === selectedId
          const sub = p.category === 'food' ? [p.price, p.note].filter(Boolean).join(', ') : p.note
          return (
            <button key={p.id} onClick={() => onSelect(p.id)} className="flex w-full items-center gap-3 rounded-[14px] p-2.5 text-left">
              <div className="grid size-[38px] shrink-0 place-items-center rounded-[12px]" style={{ background: on ? meta.color : meta.tint, color: on ? '#fff' : meta.color }}>
                <Icon className="size-[18px]" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[14.5px] font-bold" style={on ? { color: meta.color } : undefined}>{p.name}</div>
                {sub && <div className="mt-0.5 truncate text-xs text-muted">{sub}</div>}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function TownPanel({ townId, sights, selected, onSelect }: { townId: string; sights: Place[]; selected?: Place; onSelect: (id: string) => void }) {
  const town = townById[townId]
  return (
    <div className="soft-scroll grid h-full auto-rows-max grid-cols-[minmax(0,1fr)] content-start gap-3.5 overflow-y-auto px-[18px] pt-1 pb-[18px] lg:pt-[22px]">
      <div className="overflow-hidden rounded-lg bg-surface shadow-1">
        <PlaceHero key={town.id} place={placeById[town.id]} className="h-32" />
        <div className="px-4 py-3">
          <div className="font-serif text-[26px] leading-none font-semibold text-[#6B4A22] italic">{town.nameLocal}</div>
          <div className="mt-1.5 text-[13px] text-ink-2">{town.intro}</div>
        </div>
      </div>

      <div className="rounded-lg bg-surface px-4 py-3 shadow-1">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-bold text-ink-2">숙소에서 가는 법</div>
          <span className="rounded-lg bg-sunken px-2 py-1 text-xs font-bold text-ink-2">{town.duration}</span>
        </div>
        <div className="mt-1.5">
          {town.steps.map((st, i) => {
            const Icon = STEP_ICON[st.mode]
            return (
              <div key={i} className="grid grid-cols-[28px_1fr] items-center gap-2.5 py-2">
                <span className="grid size-7 place-items-center rounded-full bg-sunken text-ink-2"><Icon className="size-[15px]" /></span>
                <div>
                  <div className="text-sm font-bold">{st.title}</div>
                  {st.sub && <div className="text-xs text-muted">{st.sub}</div>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {!!town.tips?.length && (
        <div className="flex gap-2.5 rounded-md bg-warn-bg px-3.5 py-3">
          <Lightbulb className="mt-0.5 size-[18px] shrink-0 text-warn" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-warn">알아 두면 좋아요</div>
            <ul className="mt-1 grid gap-1 text-[13px] leading-normal text-ink-2">
              {town.tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
      )}

      <PlaceList title="명소" items={sights.filter((p) => p.category !== 'food')} selectedId={selected?.id} onSelect={onSelect} />
      <PlaceList title="맛집" items={sights.filter((p) => p.category === 'food')} selectedId={selected?.id} onSelect={onSelect} />
    </div>
  )
}
