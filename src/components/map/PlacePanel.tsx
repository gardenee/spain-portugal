import { Bus, CalendarPlus, Footprints, Map as MapIcon, Navigation, PencilLine, Plus, Route } from 'lucide-react'
import { useState } from 'react'
import { cityById, nights } from '../../data/cities'
import type { CityId, LatLng, Place, PlaceCategory } from '../../data/types'
import { mapsDirectionsUrl, mapsSearchUrl } from '../../lib/maps'
import { href } from '../../lib/router'
import { parse } from '../../lib/date'
import { CATEGORY, cx } from '../meta'
import { Button, Chip, LinkButton } from '../ui'
import { DatePickSheet } from '../plan/PlanSheets'
import { NewPlaceSheet } from '../plan/NewPlaceSheet'
import { addToDay } from '../../lib/plan'
import { showToast } from '../../lib/toast'
import { fmtMD } from '../../lib/date'
import { PhotoStrip } from '../PhotoStrip'
import { PlaceHero } from '../PlaceHero'
import { DishLinks, PlaceFacts, PlaceTags, Stops } from '../PlaceFacts'

export type Filter = 'all' | PlaceCategory
const FILTERS: PlaceCategory[] = ['sight', 'food', 'run', 'daytrip', 'etc', 'event', 'transit']
const GROUP_ORDER: PlaceCategory[] = ['sight', 'food', 'etc', 'run', 'event', 'daytrip', 'transit']
const WALK_LIMIT_KM = 1.5

function distanceKm(a: LatLng, b: LatLng) {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

function Distance({ place, from, selected }: { place: Place; from: LatLng; selected?: boolean }) {
  const km = distanceKm(from, place.latlng)
  const walk = km <= WALK_LIMIT_KM
  const color = selected ? CATEGORY[place.category].color : undefined
  return (
    <div className="ml-auto flex shrink-0 flex-col items-end gap-px">
      <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-ink-2" style={{ color }}>
        {walk ? <Footprints className="size-[13px]" /> : <Bus className="size-[13px]" />}
        {walk ? `${Math.max(1, Math.round(km * 12.5))}분` : '대중교통'}
      </span>
      <small className="tnum text-[11px] text-muted">{km.toFixed(1)}km</small>
    </div>
  )
}

function Tile({ place, selected, size = 38 }: { place: Place; selected?: boolean; size?: number }) {
  const { icon: Icon, color, tint } = CATEGORY[place.category]
  return (
    <div
      className="grid shrink-0 place-items-center rounded-[12px] transition"
      style={{ width: size, height: size, background: selected ? color : tint, color: selected ? '#fff' : color, boxShadow: selected ? `0 4px 10px ${color}59` : undefined }}
    >
      <Icon className="size-[18px]" strokeWidth={1.9} />
    </div>
  )
}

function Row({ place, from, selected, onSelect }: { place: Place; from: LatLng; selected: boolean; onSelect: () => void }) {
  return (
    <button id={`place-${place.id}`} onClick={onSelect} className="flex w-full items-center gap-3 rounded-[14px] p-2.5 text-left">
      <Tile place={place} selected={selected} />
      <div className="min-w-0">
        <div className="truncate text-[14.5px] font-bold" style={selected ? { color: CATEGORY[place.category].color } : undefined}>{place.name}</div>
        {(place.note || place.price) && <div className="mt-0.5 truncate text-xs text-muted">{[place.price, place.note].filter(Boolean).join(', ')}</div>}
      </div>
      {place.travel ? (
        <span className="ml-auto shrink-0 rounded-lg bg-sunken px-2 py-1 text-xs font-bold whitespace-nowrap text-ink-2">{place.travel}</span>
      ) : (
        <Distance place={place} from={from} selected={selected} />
      )}
    </button>
  )
}

function CourseSketch({ path }: { path: LatLng[] }) {
  const lats = path.map((p) => p[0])
  const lngs = path.map((p) => p[1])
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)]
  const kx = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180))
  const w = (maxLng - minLng) * kx || 1e-6
  const h = maxLat - minLat || 1e-6
  const scale = Math.min(136 / w, 40 / h)
  const ox = (160 - w * scale) / 2
  const oy = (58 - h * scale) / 2
  const pts = path.map(([lat, lng]) => [ox + (lng - minLng) * kx * scale, oy + (maxLat - lat) * scale])
  return (
    <svg viewBox="0 0 160 58" className="block h-[58px] w-full rounded-[10px] bg-[#E3F1E8]" aria-hidden>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#2F8A5B" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[0][0]} cy={pts[0][1]} r={4.5} fill="#fff" stroke="#2F8A5B" strokeWidth={2.5} />
    </svg>
  )
}

function RunCard({ place, selected, onSelect }: { place: Place; selected: boolean; onSelect: () => void }) {
  return (
    <button
      id={`place-${place.id}`}
      onClick={onSelect}
      className={cx('rounded-md bg-surface px-3 pt-2.5 pb-3 text-left shadow-1 transition', selected && 'shadow-[0_0_0_2px_#2F8A5B,0_6px_20px_rgba(34,30,25,.06)]')}
    >
      {place.path && <CourseSketch path={place.path} />}
      <div className="mt-2 text-[13.5px] font-bold" style={selected ? { color: '#2F8A5B' } : undefined}>{place.name}</div>
      <div className="mt-px text-xs text-muted">{place.distanceKm}km</div>
    </button>
  )
}

const PLANNABLE: PlaceCategory[] = ['sight', 'food', 'etc', 'daytrip', 'run']

export function PlaceDetail({ place, from, framed }: { place: Place; from: LatLng; framed?: boolean }) {
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState(false)
  return (
    <div className="bg-surface">
      <PlaceHero key={place.id} place={place} className="h-40" placeholder={framed} />
      <div className="p-4">
      <div className="flex items-start gap-3">
        <Tile place={place} selected size={44} />
        <div className="min-w-0 flex-1">
          <div className="text-lg font-bold">{place.name}</div>
          {place.nameLocal && <div className="mt-0.5 text-xs font-medium text-muted">{place.nameLocal}</div>}
          <PlaceTags place={place} />
        </div>
        {place.category !== 'stay' && (place.travel ? <span className="shrink-0 rounded-lg bg-sunken px-2 py-1 text-xs font-bold text-ink-2">{place.travel}</span> : <Distance place={place} from={from} />)}
      </div>
      {place.note && <p className="mt-2.5 text-[13px] leading-relaxed text-ink-2">{place.note}</p>}
      <PlaceFacts place={place} />
      <DishLinks place={place} />
      <Stops place={place} />
      <PhotoStrip key={place.id} owner={`place:${place.id}`} compact className="mt-3" />
      <div className="mt-3 grid grid-cols-2 gap-2">
        {place.category === 'run' ? (
          <LinkButton variant="dark" className="px-2" href={href('run', place.id)} external={false}><Route />코스 자세히</LinkButton>
        ) : (
          <LinkButton variant="dark" className="px-2" href={mapsDirectionsUrl(place)}><Navigation />길찾기</LinkButton>
        )}
        <LinkButton variant="soft" className="px-2" href={mapsSearchUrl(place)}><MapIcon />구글맵에서 보기</LinkButton>
      </div>
      {(PLANNABLE.includes(place.category) || place.custom) && (
        <div className={cx('mt-2 grid gap-2', place.custom && 'grid-cols-[1fr_auto]')}>
          {PLANNABLE.includes(place.category) && <Button className="px-2" onClick={() => setPicking(true)}><CalendarPlus />일정에 넣기</Button>}
          {place.custom && <Button className="px-4" onClick={() => setEditing(true)}><PencilLine />수정</Button>}
        </div>
      )}
      {picking && (
        <DatePickSheet
          place={place}
          title={`${place.name}, 언제 갈까요?`}
          onPick={(d) => { addToDay(place.id, d); showToast(`${fmtMD(d)}에 넣었어요`) }}
          onClose={() => setPicking(false)}
        />
      )}
      {editing && <NewPlaceSheet cityId={place.cityId} initial={place} submitLabel="저장" onClose={() => setEditing(false)} />}
      </div>
    </div>
  )
}

export function PlacePanel({
  cityId, cityPlaces, filter, onFilter, selected, onSelect,
}: {
  cityId: CityId
  cityPlaces: Place[]
  filter: Filter
  onFilter: (f: Filter) => void
  selected?: Place
  onSelect: (id: string) => void
}) {
  const city = cityById[cityId]
  const stay = cityPlaces.find((p) => p.category === 'stay')!
  const [adding, setAdding] = useState(false)
  const others = cityPlaces.filter((p) => p.category !== 'stay')
  const shown = filter === 'all' ? others : others.filter((p) => p.category === filter)
  const byDistance = (a: Place, b: Place) => distanceKm(stay.latlng, a.latlng) - distanceKm(stay.latlng, b.latlng)
  const groups = GROUP_ORDER.map((c) => ({ c, items: shown.filter((p) => p.category === c).sort(byDistance) })).filter((g) => g.items.length)
  const checkIn = parse(city.checkIn)

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="grid gap-3.5 px-[18px] pt-1 pb-3.5 lg:pt-[22px]">
        <div className="hidden items-end justify-between px-1 lg:flex">
          <div>
            <div className="font-serif text-[30px] leading-none font-semibold italic" style={{ color: city.fg }}>{city.nameLocal}</div>
            <div className="mt-1.5 text-xs font-medium text-muted">{checkIn.getMonth() + 1}월 {checkIn.getDate()}일부터 {nights(city)}박</div>
          </div>
          <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: city.bg, color: city.fg }}>장소 {cityPlaces.length}곳</span>
        </div>

        <div className="flex items-center gap-3 rounded-md bg-surface px-3.5 py-3 shadow-1">
          <Tile place={stay} />
          <button className="min-w-0 flex-1 text-left" onClick={() => onSelect(stay.id)}>
            <div className="text-xs font-medium text-muted">거리 기준</div>
            <div className="mt-px truncate text-[15px] font-bold">{stay.name}</div>
          </button>
          <LinkButton size="sm" href={mapsDirectionsUrl(stay)}><Navigation />숙소로</LinkButton>
        </div>

        <div className="scrollbar-none -mx-[18px] flex gap-1.5 overflow-x-auto px-[18px]">
          <Chip active={filter === 'all'} onClick={() => onFilter('all')} className="h-[30px] px-3 text-xs">전체</Chip>
          {FILTERS.map((f) => {
            const count = others.filter((p) => p.category === f).length
            if (!count) return null
            const { icon: Icon, label } = CATEGORY[f]
            return (
              <Chip key={f} active={filter === f} onClick={() => onFilter(f)} className="h-[30px] px-3 text-xs [&_svg]:size-3.5">
                <Icon />
                {label}
                <b className="font-bold opacity-60">{count}</b>
              </Chip>
            )
          })}
          <Chip onClick={() => setAdding(true)} className="h-[30px] px-3 text-xs [&_svg]:size-3.5"><Plus />장소 추가</Chip>
        </div>
      </div>
      {adding && <NewPlaceSheet cityId={cityId} onSaved={(p) => onSelect(p.id)} onClose={() => setAdding(false)} />}

      <div className="soft-scroll grid flex-1 auto-rows-max grid-cols-[minmax(0,1fr)] content-start gap-[18px] overflow-y-auto pt-1 pr-2 pb-[18px] pl-[18px]">
        {groups.map(({ c, items }) => (
          <section key={c}>
            <div className="mb-1.5 flex items-baseline gap-1.5 px-1 text-[13px] font-bold text-ink-2">
              {CATEGORY[c].group}
              <small className="text-xs font-semibold text-muted">{items.length}</small>
            </div>
            {c === 'run' ? (
              <div className="grid grid-cols-2 gap-2">
                {items.map((p) => <RunCard key={p.id} place={p} selected={p.id === selected?.id} onSelect={() => onSelect(p.id)} />)}
              </div>
            ) : (
              <div className="rounded-lg bg-surface p-1 shadow-1">
                {items.map((p) => <Row key={p.id} place={p} from={stay.latlng} selected={p.id === selected?.id} onSelect={() => onSelect(p.id)} />)}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
