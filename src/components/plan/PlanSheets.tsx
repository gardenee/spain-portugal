import { Check, ChevronRight, MapPinPlus, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { cityById } from '../../data/cities'
import type { CityId, Place, PlaceCategory } from '../../data/types'
import { fmtMD, parse, weekday } from '../../lib/date'
import { closedOn, distanceKm, useAllPlaces } from '../../lib/places'
import { addToDay, removeFromDay, stayDates, usePlan, type PlanItem } from '../../lib/plan'
import { showToast } from '../../lib/toast'
import { CATEGORY, cx } from '../meta'
import { Sheet } from '../Sheet'
import { Button, Chip } from '../ui'
import { NewPlaceSheet } from './NewPlaceSheet'

const PICKABLE: PlaceCategory[] = ['sight', 'food', 'etc', 'daytrip', 'run']

function PlaceRow({ place, date, added, onToggle, sub }: { place: Place; date: string; added: boolean; onToggle: () => void; sub: string }) {
  const { icon: Icon, color, tint } = CATEGORY[place.category]
  const closed = closedOn(place, date)
  return (
    <div className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
      <div className="grid size-[38px] shrink-0 place-items-center rounded-[12px]" style={{ background: tint, color }}><Icon className="size-[18px]" /></div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold">{place.name}</div>
        <div className={cx('truncate text-xs', closed ? 'font-semibold text-danger' : 'text-muted')}>{closed ? `${place.closed}, 이날은 닫아요` : sub}</div>
      </div>
      <button
        onClick={onToggle}
        aria-label={added ? '이날 일정에서 빼기' : '이날 일정에 넣기'}
        className={cx('grid size-[34px] shrink-0 place-items-center rounded-full transition', added ? 'bg-ink text-white' : 'text-ink shadow-[inset_0_0_0_1.5px_var(--stroke)]')}
      >
        {added ? <Check className="size-[18px]" /> : <Plus className="size-[18px]" />}
      </button>
    </div>
  )
}

export function AddPlaceSheet({ date, cityId, onClose }: { date: string; cityId: CityId; onClose: () => void }) {
  const all = useAllPlaces()
  const plan = usePlan()
  const city = cityById[cityId]
  const stay = all.find((p) => p.cityId === cityId && p.category === 'stay')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all')
  const [creating, setCreating] = useState(false)

  const cityPlaces = useMemo(() => all.filter((p) => p.cityId === cityId && PICKABLE.includes(p.category) && !p.townId), [all, cityId])
  const todayPlan = Object.entries(plan).filter(([, p]) => p.date === date)
  const addedIds = new Map(todayPlan.map(([id, p]) => [p.placeId, [id, p] as [string, PlanItem]]))
  const q = query.trim().toLowerCase()
  const match = (p: Place) => !q || [p.name, p.nameLocal, p.kind].some((s) => s?.toLowerCase().includes(q))
  const shown = cityPlaces.filter((p) => match(p) && (category === 'all' || p.category === category))
  const from = stay?.latlng ?? city.center
  const sub = (p: Place) => [p.kind ?? CATEGORY[p.category].label, p.price ?? `숙소에서 ${distanceKm(from, p.latlng).toFixed(1)}km`].join(', ')

  const toggle = (p: Place) => {
    const hit = addedIds.get(p.id)
    if (hit) removeFromDay(hit[0], hit[1], p.name)
    else addToDay(p.id, date)
  }

  const added = shown.filter((p) => addedIds.has(p.id)).sort((a, b) => addedIds.get(a.id)![1].order - addedIds.get(b.id)![1].order)
  const rest = shown.filter((p) => !addedIds.has(p.id)).sort((a, b) => distanceKm(from, a.latlng) - distanceKm(from, b.latlng))
  const groups = PICKABLE.map((c) => ({ c, items: rest.filter((p) => p.category === c) })).filter((g) => g.items.length)
  const counts = PICKABLE.map((c) => ({ c, n: cityPlaces.filter((p) => p.category === c).length })).filter((x) => x.n)

  if (creating) {
    return (
      <NewPlaceSheet
        cityId={cityId}
        submitLabel={`추가하고 ${fmtMD(date)}에 넣기`}
        onSaved={(p) => { addToDay(p.id, date); showToast(`${p.name}을(를) ${fmtMD(date)}에 넣었어요`) }}
        onClose={() => setCreating(false)}
      />
    )
  }

  const d = parse(date)
  return (
    <Sheet title={`${d.getMonth() + 1}월 ${d.getDate()}일에 넣기`} onClose={onClose}>
      <label className="flex h-[46px] items-center gap-2.5 rounded-[14px] bg-surface px-3.5 shadow-[inset_0_0_0_1.5px_var(--stroke)]">
        <Search className="size-[19px] shrink-0 text-ink-2" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`${city.name} 장소 검색`} className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold outline-none placeholder:font-normal placeholder:text-muted" />
      </label>
      <div className="scrollbar-none -mx-5 flex gap-1.5 overflow-x-auto px-5">
        <Chip active={category === 'all'} onClick={() => setCategory('all')} className="h-8 px-3 text-[12.5px]">전체</Chip>
        {counts.map(({ c, n }) => <Chip key={c} active={category === c} onClick={() => setCategory(c)} className="h-8 px-3 text-[12.5px]">{CATEGORY[c].label} {n}</Chip>)}
      </div>

      {added.length > 0 && (
        <section>
          <div className="mx-0.5 mb-0.5 text-xs font-bold text-muted">이날 넣은 곳 {added.length}</div>
          {added.map((p) => <PlaceRow key={p.id} place={p} date={date} added onToggle={() => toggle(p)} sub={sub(p)} />)}
        </section>
      )}
      {groups.map(({ c, items }) => (
        <section key={c}>
          <div className="mx-0.5 mb-0.5 text-xs font-bold text-muted">{CATEGORY[c].group}</div>
          {items.map((p) => <PlaceRow key={p.id} place={p} date={date} added={false} onToggle={() => toggle(p)} sub={sub(p)} />)}
        </section>
      ))}

      <button onClick={() => setCreating(true)} className="flex items-center gap-3 rounded-lg bg-surface px-3.5 py-3 text-left shadow-[inset_0_0_0_1.5px_var(--color-line)]">
        <div className="grid size-[38px] place-items-center rounded-[12px] bg-terra-50 text-terra-600"><MapPinPlus className="size-[19px]" /></div>
        <div className="flex-1">
          <div className="text-sm font-bold">찾는 곳이 없나요?</div>
          <div className="text-xs text-muted">구글에서 찾거나 직접 넣어요</div>
        </div>
        <ChevronRight className="size-[18px] text-muted" />
      </button>
    </Sheet>
  )
}

export function DatePickSheet({ place, title, exclude, onPick, onClose }: { place: Place; title: string; exclude?: string; onPick: (date: string) => void; onClose: () => void }) {
  const plan = usePlan()
  const dates = stayDates(place.cityId).filter((d) => d !== exclude)
  const [picked, setPicked] = useState<string | undefined>()
  const count = (date: string) => Object.values(plan).filter((p) => p.date === date).length
  const has = (date: string) => Object.values(plan).some((p) => p.date === date && p.placeId === place.id)

  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>취소</Button>
          <Button variant="dark" disabled={!picked} className="disabled:opacity-40" onClick={() => picked && (onPick(picked), onClose())}>{picked ? `${fmtMD(picked)}에 넣기` : '날짜를 골라요'}</Button>
        </>
      }
    >
      <div className="grid grid-cols-3 gap-2">
        {dates.map((date) => {
          const closed = closedOn(place, date)
          return (
            <button
              key={date}
              onClick={() => setPicked(date)}
              className={cx('rounded-md px-3 py-2.5 text-left transition', picked === date ? 'bg-ink text-white' : 'bg-surface shadow-[inset_0_0_0_1.5px_var(--color-line)]')}
            >
              <div className="tnum text-[17px] font-extrabold">{fmtMD(date)}</div>
              <div className={cx('text-xs', picked === date ? 'text-white/70' : closed ? 'font-semibold text-danger' : 'text-muted')}>
                {weekday(date)}, {closed ? '휴무' : has(date) ? '이미 있어요' : `${count(date)}곳`}
              </div>
            </button>
          )
        })}
      </div>
      <p className="mx-0.5 text-xs text-muted">{cityById[place.cityId].name}에 머무는 날만 보여요. 고른 날 맨 끝에 들어가요.</p>
    </Sheet>
  )
}
