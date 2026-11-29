import { ArrowUpDown, Check, Compass, Footprints, LogIn, LogOut, PencilLine, PlaneLanding, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cities, cityById, nights, TRIP } from '../data/cities'
import { places } from '../data/places'
import type { CityId } from '../data/types'
import { CityStamp } from '../components/IberiaMap'
import { PhotoStrip } from '../components/PhotoStrip'
import { Button, Card, Chip, PageTitle, StatusBadge } from '../components/ui'
import { DayPlan } from '../components/plan/DayPlan'
import { AddPlaceSheet } from '../components/plan/PlanSheets'
import { usePlan } from '../lib/plan'
import { holidayOn } from '../data/holidays'
import { cx, EVENT_ICON, STATUS } from '../components/meta'
import { addDays, dateRange, fmtMD, parse, todayISO, weekday } from '../lib/date'
import { href } from '../lib/router'
import { put, remove, useEntries } from '../lib/store'
import { cityOn, dayNumber, itemsOn, type DayItem } from '../lib/trip'

type Group = CityId | 'home'

function groupOf(date: string): Group {
  return cities.find((c) => date >= c.checkIn && date < c.checkOut)?.id ?? 'home'
}

function datesOf(group: Group): string[] {
  if (group === 'home') return dateRange(cities[cities.length - 1].checkOut, TRIP.end)
  const c = cityById[group]
  return dateRange(c.checkIn, addDays(c.checkOut, -1))
}

function longDate(date: string) {
  const d = parse(date)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${weekday(date)}요일`
}

function itemTitle(item: DayItem) {
  const b = item.booking
  return item.type === 'checkin' ? `${b.title} 체크인` : item.type === 'checkout' ? `${b.title} 체크아웃` : item.type === 'arrive' ? '인천 도착' : b.title
}

function Item({ item }: { item: DayItem }) {
  const b = item.booking
  const stayLike = item.type === 'checkin' || item.type === 'checkout'
  const Icon = item.type === 'checkin' ? LogIn : item.type === 'checkout' ? LogOut : item.type === 'arrive' ? PlaneLanding : EVENT_ICON[b.kind]
  const city = b.cityId ? cityById[b.cityId] : undefined
  const title = itemTitle(item)
  const sub = item.type === 'checkin' || item.type === 'checkout' ? undefined : item.type === 'arrive' ? '집으로' : b.dateNote ?? b.subtitle

  return (
    <div>
      <a href={href('bookings', b.id)} className="flex items-center gap-3 rounded-lg bg-surface px-3.5 py-[13px] shadow-1">
        <div
          className={cx('grid size-[38px] shrink-0 place-items-center rounded-[12px]', !stayLike && STATUS[b.status].tile)}
          style={stayLike && city ? { background: city.bg, color: city.fg } : undefined}
        >
          <Icon className="size-[19px]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-bold">{title}</span>
            {b.userTime && item.type === 'event' && <span className="tnum shrink-0 text-xs font-bold text-ink-2">{b.userTime}</span>}
          </div>
          {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
        </div>
        {!stayLike && b.status !== 'booked' && <StatusBadge status={b.status} />}
      </a>
    </div>
  )
}

function Memo({ date }: { date: string }) {
  const memos = useEntries<{ text: string }>('memo')
  const saved = memos[date]?.text ?? ''
  const [draft, setDraft] = useState<string | null>(null)
  const editing = draft !== null
  const text = draft ?? saved
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!ref.current) return
    ref.current.style.height = 'auto'
    ref.current.style.height = `${ref.current.scrollHeight}px`
  }, [text, editing])

  return (
    <label className={cx('mt-2.5 flex items-start gap-2 rounded-md bg-surface px-3.5 py-3 text-sm leading-relaxed shadow-[inset_0_0_0_1.5px_var(--color-line)]', editing && 'shadow-[inset_0_0_0_1.5px_var(--stroke)]')}>
      <PencilLine className="mt-0.5 size-4 shrink-0 text-muted" />
      <textarea
        ref={ref}
        rows={1}
        value={text}
        placeholder="메모를 남겨 보세요"
        onFocus={() => setDraft(saved)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (text.trim() !== saved) {
            if (text.trim()) put('memo', date, { text: text.trim() })
            else remove('memo', date)
          }
          setDraft(null)
        }}
        className="w-full resize-none bg-transparent text-ink-2 outline-none placeholder:text-muted"
      />
    </label>
  )
}

function Ideas({ cityId }: { cityId: CityId }) {
  const ideas = places.filter((p) => p.cityId === cityId && (p.category === 'daytrip' || p.category === 'run')).slice(0, 4)
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {ideas.map((p) => (
        <a key={p.id} href={href(p.category === 'run' ? 'run' : 'map', p.id)} className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-surface px-3.5 text-[13px] font-semibold text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)]">
          {p.category === 'run' ? <Footprints className="size-[15px]" /> : <Compass className="size-[15px]" />}
          {p.name}
        </a>
      ))}
    </div>
  )
}

export function Days({ param }: { param?: string }) {
  const today = todayISO()
  const fromParam: Group | undefined = param
    ? /^\d{4}-/.test(param) ? groupOf(param) : (param as Group)
    : undefined
  const [group, setGroup] = useState<Group>(fromParam ?? (today >= TRIP.start && today <= TRIP.end ? groupOf(today) : 'bcn'))

  useEffect(() => {
    if (param && /^\d{4}-/.test(param)) document.getElementById(`day-${param}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    else window.scrollTo({ top: 0 })
  }, [param, group])

  const plan = usePlan()
  const [editing, setEditing] = useState<string | null>(null)
  const [adding, setAdding] = useState<{ date: string; cityId: CityId } | null>(null)
  const city = group === 'home' ? undefined : cityById[group]
  const dates = datesOf(group)

  return (
    <div className="mx-auto max-w-[560px]">
      <PageTitle>일정</PageTitle>
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5">
        {cities.map((c) => <Chip key={c.id} activeText={c.on} active={group === c.id} onClick={() => setGroup(c.id)}>{c.name}</Chip>)}
        <Chip active={group === 'home'} onClick={() => setGroup('home')}>귀국</Chip>
      </div>

      {city ? (
        <Card className="mt-3.5 flex items-center gap-3.5 px-4 py-3.5">
          <CityStamp city={city} className="h-[70px] w-[92px] shrink-0" />
          <div>
            <div className="font-serif text-[26px] font-semibold italic" style={{ color: city.fg }}>{city.nameLocal}</div>
            <div className="mt-0.5 text-sm font-bold">{city.name} {nights(city)}박</div>
            <div className="mt-0.5 text-xs font-medium text-muted">{longDate(city.checkIn)}부터 {longDate(city.checkOut)}까지</div>
          </div>
        </Card>
      ) : (
        <Card className="mt-3.5 px-4 py-4">
          <div className="font-serif text-[26px] font-semibold italic text-ink-2">Home</div>
          <div className="mt-0.5 text-sm font-bold">말라가에서 마드리드 거쳐 인천으로</div>
        </Card>
      )}

      {dates.map((date) => {
        const items = itemsOn(date)
        const planned = Object.values(plan).filter((p) => p.date === date).length
        const dayCity = cityOn(date)
        return (
          <section key={date} id={`day-${date}`} className="mt-6 scroll-mt-4">
            <div className="mx-1 mb-2.5 flex items-center gap-2">
              <span className="tnum text-xl font-extrabold tracking-[-0.03em]">{fmtMD(date)}</span>
              <span className="text-sm font-semibold text-ink-2">{weekday(date)}요일</span>
              {holidayOn(date, dayCity?.id) && <span className="rounded-full bg-danger-bg px-2 py-0.5 text-[11px] font-bold text-danger">{holidayOn(date, dayCity?.id)!.name}</span>}
              {date === today && <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-white">오늘</span>}
              <span className="ml-auto text-xs font-semibold text-muted">{dayNumber(date)}일째</span>
              {planned > 0 && (
                <Button size="sm" variant={editing === date ? 'dark' : 'outline'} className="h-8 px-3" onClick={() => setEditing(editing === date ? null : date)}>
                  {editing === date ? <><Check />완료</> : <><ArrowUpDown />편집</>}
                </Button>
              )}
            </div>
            <DayPlan date={date} editing={editing === date} renderBooking={(i) => <Item item={i} />} bookingTitle={itemTitle} />
            {dayCity && editing !== date && <Button className="mt-2.5 w-full" onClick={() => setAdding({ date, cityId: dayCity.id })}><Plus />장소 넣기</Button>}
            <Memo date={date} />
            <PhotoStrip owner={`day:${date}`} compact className="mt-2" />
            {items.length === 0 && planned === 0 && dayCity && <Ideas cityId={dayCity.id} />}
          </section>
        )
      })}
      {adding && <AddPlaceSheet date={adding.date} cityId={adding.cityId} onClose={() => setAdding(null)} />}
    </div>
  )
}
