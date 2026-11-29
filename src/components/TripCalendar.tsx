import { cityById, TRIP } from '../data/cities'
import type { CityId } from '../data/types'
import { parse } from '../lib/date'
import { calendarDates, calendarEventsOn, cityOn, staySpans } from '../lib/trip'
import { holidayOn } from '../data/holidays'
import { MapPin } from 'lucide-react'
import { usePlan } from '../lib/plan'
import { Card } from './ui'
import { cx, EVENT_ICON } from './meta'

const DOW = ['월', '화', '수', '목', '금', '토', '일']
const EVENT_COLOR = { booked: 'text-muted', todo: 'text-danger', tbd: 'text-warn' } as const

export function TripCalendar({ size = 'sm', today, onSelect, onCity }: { size?: 'sm' | 'lg'; today?: string; onSelect?: (date: string) => void; onCity?: (id: CityId) => void }) {
  const dates = calendarDates()
  const spans = staySpans()
  const weeks = Array.from({ length: dates.length / 7 }, (_, w) => dates.slice(w * 7, w * 7 + 7))
  const lg = size === 'lg'
  const plan = usePlan()
  const placeCount = (date: string) => Object.values(plan).filter((p) => p.date === date).length

  return (
    <Card className={lg ? 'px-4 pt-[18px] pb-2' : 'px-3 pt-4 pb-1.5'}>
      <div className="grid grid-cols-7 pb-1.5">
        {DOW.map((d, i) => (
          <div key={d} className={cx('text-xs font-semibold', lg ? 'pl-2' : 'text-center', i === 6 ? 'text-danger' : 'text-muted')}>{d}</div>
        ))}
      </div>

      {weeks.map((week, w) => (
        <div
          key={w}
          className={cx('grid grid-cols-7 gap-y-[5px]', w > 0 && 'border-t border-line', lg ? 'min-h-[118px] grid-rows-[auto_28px_auto] py-3' : 'grid-rows-[auto_26px_26px] pt-2 pb-2.5')}
        >
          {week.map((date, c) => {
            const d = parse(date)
            const out = date < TRIP.start || date > TRIP.end
            return (
              <button
                key={date}
                onClick={() => !out && onSelect?.(date)}
                className={cx('row-start-1 font-bold leading-7', lg ? 'pl-2 text-left text-[15px]' : 'text-center text-sm', (c === 6 || holidayOn(date, cityOn(date)?.id)) && 'text-danger', out && 'font-medium text-muted')}
                style={{ gridColumn: c + 1 }}
              >
                <span className={cx('inline-block h-7 min-w-7 rounded-full px-1', date === today && 'bg-ink text-white')}>
                  {d.getDate() === 1 ? `${d.getMonth() + 1}/1` : d.getDate()}
                </span>
              </button>
            )
          })}

          {spans.map((s) => {
            const a = Math.max(s.from, w * 7)
            const b = Math.min(s.to, w * 7 + 7)
            if (a >= b) return null
            const lengths = weeks.map((_, i) => Math.max(0, Math.min(s.to, i * 7 + 7) - Math.max(s.from, i * 7)))
            const showLabel = lengths.indexOf(Math.max(...lengths)) === w
            const city = s.id === 'home' ? undefined : cityById[s.id]
            return (
              <button
                key={s.id}
                type="button"
                disabled={!city || !onCity}
                onClick={() => city && onCity?.(city.id)}
                className={cx(
                  'row-start-2 flex items-center text-left disabled:cursor-default overflow-hidden rounded-lg px-2 font-bold whitespace-nowrap',
                  lg ? 'mx-[3px] text-[13px]' : 'mx-0.5 text-xs',
                  a > s.from && 'ml-0 rounded-l-none',
                  b < s.to && 'mr-0 rounded-r-none',
                  !city && 'bg-sunken text-ink-2',
                )}
                style={{ gridColumn: `${a - w * 7 + 1} / span ${b - a}`, ...(city && { background: city.bg, color: city.fg }) }}
              >
                {showLabel && (
                  <>
                    {s.name}
                    {s.nights && <small className="ml-1 text-xs font-medium opacity-85">{s.nights}박</small>}
                  </>
                )}
              </button>
            )
          })}

          {week.map((date, c) => {
            const events = calendarEventsOn(date).slice(0, 2)
            const places = placeCount(date)
            if (!events.length && !places) return null
            return (
              <div
                key={date}
                className={cx('row-start-3 flex min-w-0', lg ? 'flex-col gap-1 px-1.5 pt-0.5' : 'items-center justify-center gap-0.5')}
                style={{ gridColumn: c + 1 }}
              >
                {events.map((e) => {
                  const Icon = EVENT_ICON[e.icon]
                  return lg ? (
                    <div key={e.bookingId} className={cx('flex items-center gap-1.5 overflow-hidden text-xs font-semibold', EVENT_COLOR[e.status])}>
                      <Icon className="size-[15px] shrink-0" strokeWidth={1.75} />
                      <span className="truncate text-ink-2">{e.label}</span>
                    </div>
                  ) : (
                    <Icon key={e.bookingId} className={cx('size-[17px] shrink-0', EVENT_COLOR[e.status])} strokeWidth={1.75} />
                  )
                })}
                {places > 0 && (lg ? (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                    <MapPin className="size-[15px] shrink-0 text-muted" strokeWidth={1.75} />
                    장소 {places}곳
                  </div>
                ) : events.length < 2 && (
                  <span className="tnum inline-flex items-center text-[11px] font-bold text-ink-2"><MapPin className="size-[15px] text-muted" strokeWidth={1.75} />{places}</span>
                ))}
              </div>
            )
          })}
        </div>
      ))}
    </Card>
  )
}
