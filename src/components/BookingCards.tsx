import { Bell, Check, ChevronRight, Copy, ExternalLink, MapPin, Navigation, Pencil, PencilLine, Phone, Plane, ReceiptText, TrainFront } from 'lucide-react'
import { useState } from 'react'
import { cityById } from '../data/cities'
import { placeById } from '../data/places'
import type { BookingView as Booking } from '../lib/bookings'
import { BookingEditSheet } from './BookingEditSheet'
import { PhotoStrip } from './PhotoStrip'
import { useExpenses, won } from '../lib/money'
import { href } from '../lib/router'
import { fmtMDW, parse, todayISO, weekday } from '../lib/date'
import { todos } from '../data/todos'
import { mapsDirectionsUrl, mapsSearchUrl } from '../lib/maps'
import { Badge, Card, CityMark, IconTile, LinkButton, StatusBadge } from './ui'
import { AMENITY, cx, EVENT_ICON, STATUS } from './meta'

const longDate = (dt: string) => {
  const d = parse(dt)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${weekday(dt)}요일`
}
const time = (dt?: string) => (dt && dt.length > 10 ? dt.slice(11, 16) : '')
const tel = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

function CopyText({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      aria-label="복사"
      className="text-muted"
      onClick={() => {
        navigator.clipboard?.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1200)
      }}
    >
      {copied ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
    </button>
  )
}

function EditButton({ booking }: { booking: Booking }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation()
          setOpen(true)
        }}
        aria-label="편집"
        className="grid size-[30px] shrink-0 place-items-center rounded-full text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)] transition active:scale-95"
      >
        <Pencil className="size-[14px]" />
      </button>
      {open && <BookingEditSheet booking={booking} onClose={() => setOpen(false)} />}
    </>
  )
}

function LinkedExpense({ bookingId }: { bookingId: string }) {
  const linked = useExpenses().filter((e) => e.bookingId === bookingId)
  if (!linked.length) return null
  const sum = linked.reduce((s, e) => s + e.krw, 0)
  return (
    <a href={href('money')} className="flex items-center gap-2 rounded-sm bg-sunken px-3 py-2.5 text-[13px]">
      <ReceiptText className="size-3.5 text-muted" />
      <span className="text-ink-2">가계부에 있어요</span>
      <span className="tnum ml-auto font-bold">{won(sum)}</span>
      <ChevronRight className="size-3.5 text-muted" />
    </a>
  )
}

function Notes({ booking: b }: { booking: Booking }) {
  if (!b.note && !b.memo) return <LinkedExpense bookingId={b.id} />
  return (
    <div className="grid gap-2">
      <LinkedExpense bookingId={b.id} />
      {b.note && <p className="rounded-sm bg-sunken px-3 py-2.5 text-[13px] leading-relaxed text-ink-2">{b.note}</p>}
      {b.memo && (
        <p className="flex items-start gap-2 rounded-sm bg-surface px-3 py-2.5 text-[13px] leading-relaxed whitespace-pre-line text-ink-2 shadow-[inset_0_0_0_1.5px_var(--color-line)]">
          <PencilLine className="mt-0.5 size-3.5 shrink-0 text-muted" />
          {b.memo}
        </p>
      )}
    </div>
  )
}

function RefRow({ value }: { value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-sm bg-sunken px-3 py-2.5 text-[13px]">
      <span className="text-xs font-medium text-muted">예약번호</span>
      <span className="tnum ml-auto font-bold tracking-wide">{value}</span>
      <CopyText text={value} />
    </div>
  )
}

export function BoardingPass({ booking: b }: { booking: Booking }) {
  const f = b.flight!
  return (
    <div id={`b-${b.id}`} className="ticket-shadow">
      <div className="ticket-top rounded-t-lg bg-surface px-5 pt-[18px] pb-4">
        <div className="flex items-center justify-between">
          <StatusBadge status={b.status} />
          <div className="flex items-center gap-2.5">
            <span className="tnum text-[13px] font-bold tracking-wide text-ink-2">{f.code || '편명 미정'}</span>
            <EditButton booking={b} />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <div className="font-serif text-[40px] leading-none font-semibold tracking-[-0.02em]">{f.from}</div>
          <div className="flex items-center gap-2 text-terra-500">
            <span className="flex-1 border-t-[1.5px] border-dashed border-line-strong" />
            <Plane className="size-5" />
            <span className="flex-1 border-t-[1.5px] border-dashed border-line-strong" />
          </div>
          <div className="font-serif text-[40px] leading-none font-semibold tracking-[-0.02em]">{f.to}</div>
        </div>
        <div className="mt-3.5 grid grid-cols-2">
          <div>
            <div className="text-xs font-medium text-muted">{f.fromName} 출발</div>
            <div className={cx('tnum mt-0.5 text-[17px] font-bold', !time(b.start) && 'text-line-strong')}>{time(b.start) || '--:--'}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-muted">{f.toName} 도착</div>
            <div className={cx('tnum mt-0.5 text-[17px] font-bold', !time(b.end) && 'text-line-strong')}>
              {b.end && b.end.slice(0, 10) !== b.start.slice(0, 10) && <span className="mr-1 text-xs font-semibold text-ink-2">다음 날</span>}
              {time(b.end) || '--:--'}
            </div>
          </div>
        </div>
        <div className="mt-3 text-xs font-semibold text-ink-2">{longDate(b.start)}</div>
      </div>
      <div className="ticket-bottom rounded-b-lg bg-surface">
      <div className="mx-[18px] border-t-2 border-dashed border-line" />
      <div className="grid grid-cols-[auto_1fr] gap-x-[18px] gap-y-1.5 px-5 pt-3.5 pb-[18px] text-[13px]">
        <span className="text-xs font-medium text-muted">좌석</span>
        <span className={cx('font-semibold', !f.seat && 'text-line-strong')}>{f.seat || '-'}</span>
        <span className="text-xs font-medium text-muted">탑승객</span>
        <span className="font-semibold">{f.passengers.map((p) => <div key={p}>{p}</div>)}</span>
        {b.fields?.map((x) => (
          <span key={x.label} className="contents">
            <span className="text-xs font-medium text-muted">{x.label}</span>
            <span className="font-semibold">{x.value}</span>
          </span>
        ))}
        {b.ref && (
          <>
            <span className="text-xs font-medium text-muted">예약번호</span>
            <span className="flex items-center gap-2 font-semibold tracking-wide">{b.ref}<CopyText text={b.ref} /></span>
          </>
        )}
      </div>
      <div className="grid gap-2 px-5 pb-5">
        <BookingOpens booking={b} />
        <Notes booking={b} />
        <PhotoStrip owner={`booking:${b.id}`} compact />
      </div>
      </div>
    </div>
  )
}

const OPERATOR_TONE: Record<string, [string, string]> = {
  'Renfe AVE': ['#EFE6F5', '#5B2A86'],
  iryo: ['#FBE3E6', '#B3122E'],
  OUIGO: ['#FCE4F1', '#B0105F'],
  CP: ['#E3F1E8', '#2F6B3F'],
}

function BookingOpens({ booking: b }: { booking: Booking }) {
  const todo = todos.find((t) => t.bookingId === b.id)
  if (!todo || b.status === 'booked') return null
  const open = todo.openAt && todo.openAt > todayISO()
  const md = (d: string) => `${parse(d).getMonth() + 1}월 ${parse(d).getDate()}일`
  const site = todo.link ? new URL(todo.link).hostname.replace(/^www\./, '').split('.')[0] : undefined
  return (
    <div className="flex items-center gap-2.5 rounded-md bg-warn-bg px-3.5 py-3">
      <Bell className="size-[18px] shrink-0 text-warn" />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-bold text-warn">{open ? `${md(todo.openAt!)}쯤 예매 열려요` : '지금 예매할 수 있어요'}</div>
        {todo.dueAt && <div className="text-xs text-ink-2">{md(todo.dueAt)}까지 사기</div>}
      </div>
      {todo.link && <LinkButton size="sm" href={todo.link} className="capitalize">{site === 'google' ? '항공권 검색' : site}</LinkButton>}
    </div>
  )
}

function TrainTicket({ booking: b }: { booking: Booking }) {
  const t = b.train!
  const from = cityById[t.fromCity]
  const to = cityById[t.toCity]
  const tone = t.operator ? OPERATOR_TONE[t.operator] : undefined
  const blank = (v?: string) => v || '-'
  const facts = [
    ['열차', t.number],
    ['호차', t.carriage],
    ['좌석', t.seats],
    ['등급', t.class],
  ]
  return (
    <div id={`b-${b.id}`} className="ticket-shadow">
      <div className="ticket-top rounded-t-lg bg-surface px-5 pt-[18px] pb-4">
        <div className="flex items-center justify-between">
          <StatusBadge status={b.status} />
          <div className="flex items-center gap-2.5">
            {t.operator && (
              <span className="inline-flex h-6 items-center rounded-[7px] px-2 text-xs font-extrabold" style={tone ? { background: tone[0], color: tone[1] } : undefined}>
                {t.operator}
              </span>
            )}
            <span className="tnum text-[13px] font-bold tracking-wide text-ink-2">{t.number ?? (t.operator ? '' : '열차 미정')}</span>
            <EditButton booking={b} />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-end gap-2.5">
          <div className="min-w-0">
            <div className="font-serif text-[26px] leading-none font-semibold tracking-[-0.02em] italic whitespace-nowrap" style={{ color: from.fg }}>{from.nameLocal}</div>
            <div className="mt-1.5 text-xs font-semibold text-ink-2">{t.fromStation}</div>
          </div>
          <div className="flex min-w-[52px] flex-col items-center pb-[22px]">
            <div className="flex w-full items-center gap-1.5" style={{ color: to.color }}>
              <span className="flex-1 border-t-[1.5px] border-dashed border-line-strong" />
              <TrainFront className="size-5" />
              <span className="flex-1 border-t-[1.5px] border-dashed border-line-strong" />
            </div>
          </div>
          <div className="min-w-0 text-right">
            <div className="font-serif text-[26px] leading-none font-semibold tracking-[-0.02em] italic whitespace-nowrap" style={{ color: to.fg }}>{to.nameLocal}</div>
            <div className="mt-1.5 text-xs font-semibold text-ink-2">{t.toStation}</div>
          </div>
        </div>
        <div className="mt-3.5 grid grid-cols-2">
          <div>
            <div className="text-xs font-medium text-muted">출발</div>
            <div className={cx('tnum mt-0.5 text-[17px] font-extrabold', !time(b.start) && 'text-line-strong')}>{time(b.start) || '--:--'}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-muted">도착</div>
            <div className={cx('tnum mt-0.5 text-[17px] font-extrabold', !t.arrive && 'text-line-strong')}>{t.arrive || '--:--'}</div>
          </div>
        </div>
        <div className="mt-3 text-xs font-semibold text-ink-2">{longDate(b.start)}{t.duration ? `, ${t.duration}` : ''}</div>
      </div>
      <div className="ticket-bottom flow-root rounded-b-lg bg-surface">
        <div className="mx-[18px] border-t-2 border-dashed border-line" />
        <div className="grid grid-cols-4 gap-1 px-5 pt-3.5">
          {facts.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <div className="text-[11px] font-medium text-muted">{k}</div>
              <div className={cx('tnum mt-0.5 truncate text-[15px] font-extrabold', !v && 'text-line-strong')}>{blank(v)}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-x-[18px] gap-y-1.5 px-5 pt-3 pb-4 text-[13px]">
          <span className="text-xs font-medium text-muted">탑승객</span>
          <span className="font-semibold">{t.passengers.map((p) => <div key={p}>{p}</div>)}</span>
          {b.ref && (
            <>
              <span className="text-xs font-medium text-muted">예약번호</span>
              <span className="flex items-center gap-2 font-semibold tracking-wide">{b.ref}<CopyText text={b.ref} /></span>
            </>
          )}
        </div>
        <div className="grid gap-2 px-5 pb-5">
          <BookingOpens booking={b} />
          <Notes booking={b} />
          <PhotoStrip owner={`booking:${b.id}`} compact />
        </div>
      </div>
    </div>
  )
}

function StayFacts({ booking: b }: { booking: Booking }) {
  const info = b.stay
  if (!info) return null
  const rows = [
    ['객실', info.room],
    ['침대', info.beds],
    ['크기', info.size],
    ['조식', info.breakfast],
    ['환불', info.refund],
  ].filter(([, v]) => v)
  return (
    <div className="mt-3.5">
      {rows.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 px-1 text-[13px]">
          {rows.map(([k, v]) => (
            <span key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </span>
          ))}
        </dl>
      )}
      {!!info.amenities?.length && (
        <div className="mt-3 flex flex-wrap gap-2">
          {info.amenities.map((a) => {
            const Icon = AMENITY[a].icon
            return (
              <div key={a} className="inline-flex items-center gap-1.5 rounded-sm bg-sunken px-2.5 py-2 text-[12.5px] font-semibold text-ink-2">
                <Icon className="size-4 shrink-0" />
                <span>{AMENITY[a].label}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function StayCard({ booking: b, compact = false }: { booking: Booking; compact?: boolean }) {
  const city = cityById[b.cityId!]
  const place = placeById[b.placeId!]
  const nights = Math.round((parse(b.end!).getTime() - parse(b.start).getTime()) / 86_400_000)
  return (
    <Card id={`b-${b.id}`} className="p-[18px]">
      <div className="flex items-center gap-3">
        <CityMark city={city} />
        <div className="min-w-0 flex-1">
          {compact ? (
            <>
              <div className="text-[17px] font-bold">{b.title}</div>
              <div className="mt-0.5 text-xs font-medium text-muted">{fmtMDW(b.end!)} {b.checkOut} 체크아웃</div>
            </>
          ) : (
            <>
              <div className="text-[13px] font-bold" style={{ color: city.fg }}>{city.name} {nights}박</div>
              <div className="mt-px text-xs font-medium text-muted">{parse(b.start).getMonth() + 1}월 {parse(b.start).getDate()}일 ~ {parse(b.end!).getMonth() + 1}월 {parse(b.end!).getDate()}일</div>
            </>
          )}
        </div>
        {!compact && <StatusBadge status={b.status} />}
        {!compact && <EditButton booking={b} />}
      </div>
      {!compact && (
        <>
          <div className="mt-3.5 text-lg font-bold">{b.title}</div>
          {b.subtitle && <div className="mt-0.5 text-[13px] text-muted">{b.subtitle}</div>}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            {[
              ['체크인', b.start, b.checkIn],
              ['체크아웃', b.end!, b.checkOut],
            ].map(([label, dt, note]) => (
              <div key={label} className="rounded-md bg-sunken px-[13px] py-[11px]">
                <div className="text-xs font-medium text-muted">{label}</div>
                <div className="mt-0.5 text-[17px] font-bold">{parse(dt!).getMonth() + 1}/{parse(dt!).getDate()} {weekday(dt!)}</div>
                <div className="tnum mt-px text-xs text-ink-2">{note}</div>
              </div>
            ))}
          </div>
          <StayFacts booking={b} />
          {place.address && (
            <div className="mt-2 flex items-start justify-between gap-2 px-1 text-xs text-ink-2">
              <span>{place.address}</span>
              <CopyText text={place.address} />
            </div>
          )}
          {b.ref && <div className="mt-2"><RefRow value={b.ref} /></div>}
          <div className="mt-2 empty:hidden"><Notes booking={b} /></div>
          <PhotoStrip owner={`booking:${b.id}`} compact className="mt-2" />
        </>
      )}
      <div className={cx('mt-3 grid gap-2', b.phone ? 'grid-cols-3' : 'grid-cols-2')}>
        <LinkButton variant="dark" className="px-2" href={mapsDirectionsUrl(place)}><Navigation />{compact ? '숙소로' : '길찾기'}</LinkButton>
        <LinkButton variant="soft" className="px-2" href={mapsSearchUrl(place)}><MapPin />위치</LinkButton>
        {b.phone && <LinkButton variant="soft" className="px-2" href={tel(b.phone)} external={false}><Phone />전화</LinkButton>}
      </div>
    </Card>
  )
}

export function EventCard({ booking: b, subtitle, action }: { booking: Booking; subtitle?: string; action?: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const Icon = EVENT_ICON[b.kind]
  const place = b.placeId ? placeById[b.placeId] : undefined
  const from = b.fromPlaceId ? placeById[b.fromPlaceId] : undefined
  const to = b.toPlaceId ? placeById[b.toPlaceId] : undefined
  const hasMore = true

  return (
    <Card id={`b-${b.id}`}>
      <button className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left" onClick={() => hasMore && setOpen(!open)}>
        <IconTile icon={Icon} className={STATUS[b.status].tile} />
        <div className="min-w-0 flex-1">
          <div className="text-base font-bold">{b.title}</div>
          <div className="mt-0.5 text-[13px] text-muted">{subtitle ?? b.subtitle}</div>
          {b.memo && !open && <div className="mt-1 flex items-center gap-1 truncate text-xs text-ink-2"><PencilLine className="size-3 shrink-0" />{b.memo}</div>}
        </div>
        {action ?? <StatusBadge status={b.status} />}
      </button>
      {open && (
        <div className="px-4 pb-4">
          {b.dateNote && <Badge className="mb-2 bg-sunken text-ink-2">{b.dateNote}</Badge>}
          <div className="grid gap-2">
            {b.ref && <RefRow value={b.ref} />}
            <Notes booking={b} />
            <PhotoStrip owner={`booking:${b.id}`} compact />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <EditButton booking={b} />
            {place && <LinkButton size="sm" href={mapsSearchUrl(place)}><MapPin />{place.name}</LinkButton>}
            {from && to && <LinkButton size="sm" href={mapsDirectionsUrl(to, from)}><Navigation />{from.name}에서 {to.name}</LinkButton>}
            {!from && to && <LinkButton size="sm" href={mapsSearchUrl(to)}><MapPin />{to.name}</LinkButton>}
            {b.links?.map((l) => <LinkButton key={l.url} size="sm" href={l.url}><ExternalLink />{l.label}</LinkButton>)}
          </div>
        </div>
      )}
    </Card>
  )
}

export function BookingCard({ booking }: { booking: Booking }) {
  if (booking.kind === 'flight' && booking.flight) return <BoardingPass booking={booking} />
  if (booking.kind === 'train' && booking.train) return <TrainTicket booking={booking} />
  if (booking.kind === 'stay') return <StayCard booking={booking} />
  return <EventCard booking={booking} />
}
