import { BedDouble, CircleAlert, Plane, Ticket, TrainFront } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getBookings, getHiddenBookings } from '../lib/bookings'
import { unhideItem } from '../lib/hidden'
import { HiddenList } from '../components/HiddenList'
import type { BookingView as Booking } from '../lib/bookings'
import { BookingCard } from '../components/BookingCards'
import { Chip, PageTitle } from '../components/ui'
import { parse, weekday } from '../lib/date'

type Filter = 'all' | 'pending' | 'flight' | 'stay' | 'train' | 'ticket'

const FILTERS: { id: Filter; label: string; icon?: typeof Plane; match: (b: Booking) => boolean }[] = [
  { id: 'all', label: '전체', match: () => true },
  { id: 'pending', label: '예약 전', icon: CircleAlert, match: (b) => b.status === 'todo' },
  { id: 'flight', label: '항공', icon: Plane, match: (b) => b.kind === 'flight' },
  { id: 'stay', label: '숙소', icon: BedDouble, match: (b) => b.kind === 'stay' },
  { id: 'train', label: '기차', icon: TrainFront, match: (b) => b.kind === 'train' },
  { id: 'ticket', label: '티켓', icon: Ticket, match: (b) => ['match', 'tour', 'show'].includes(b.kind) },
]

function heading(b: Booking) {
  if (b.dateNote && b.kind === 'tour') return b.dateNote
  const d = parse(b.start)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${weekday(b.start)}요일`
}

export function Bookings({ param }: { param?: string }) {
  const bookings = getBookings()
  const [filter, setFilter] = useState<Filter>('all')
  const booked = bookings.filter((b) => b.status === 'booked').length
  const list = bookings.filter(FILTERS.find((f) => f.id === filter)!.match)

  useEffect(() => {
    if (param) requestAnimationFrame(() => document.getElementById(`b-${param}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
  }, [param])

  const headings = list.map(heading)
  return (
    <div className="mx-auto max-w-[560px]">
      <PageTitle right={<span className="text-xs font-medium text-muted">{bookings.length}건 중 {booked}건 예약 완료</span>}>예약</PageTitle>
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5">
        {FILTERS.map((f) => {
          const Icon = f.icon
          const count = f.id === 'pending' ? ` ${bookings.filter(f.match).length}` : ''
          return (
            <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
              {Icon && <Icon />}
              {f.label}
              {count}
            </Chip>
          )
        })}
      </div>

      <div className="pb-4">
        {list.map((b, i) => {
          const h = headings[i]
          const show = h !== headings[i - 1]
          return (
            <div key={b.id}>
              {show && <div className="mx-1 mt-[22px] mb-2.5 text-[13px] font-bold text-muted">{h}</div>}
              <div className={show ? '' : 'mt-2.5'}><BookingCard booking={b} /></div>
            </div>
          )
        })}
      </div>
      <HiddenList label="예약" items={getHiddenBookings()} onRestore={(id) => unhideItem('booking', id)} />
    </div>
  )
}
