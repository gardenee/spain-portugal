import { ChevronRight, Footprints } from 'lucide-react'
import { getBookings } from '../lib/bookings'
import { cities, TRIP } from '../data/cities'
import { places } from '../data/places'
import { runs } from '../data/runs'
import { CityStamp, RouteMap } from '../components/IberiaMap'
import { EventCard, StayCard } from '../components/BookingCards'
import { Summary } from '../components/Summary'
import { TripCalendar } from '../components/TripCalendar'
import { FoodLink } from '../components/FoodLink'
import { DayPlan } from '../components/plan/DayPlan'
import { usePlan } from '../lib/plan'
import { Card, IconTile, SectionTitle, StatusBadge } from '../components/ui'
import { diffDays, fmtMDW, parse, todayISO, weekday } from '../lib/date'
import { href } from '../lib/router'
import { cityOn, dayNumber, itemsOn, phaseOf, stayOn } from '../lib/trip'

const goDay = (date: string) => (location.hash = href('days', date))
const goCity = (id: string) => (location.hash = href('map', id))
const goCityDays = (id: string) => (location.hash = href('days', id))

function Hero() {
  const today = todayISO()
  const dday = diffDays(today, TRIP.start)
  return (
    <div className="px-1 pt-2">
      <div className="font-serif text-[34px] leading-[1.05] font-medium tracking-[-0.02em] lg:hidden">
        Spain <em className="text-terra-500">&amp;</em>
        <br />
        Portugal
      </div>
      <div className="mt-3.5 flex items-end justify-between lg:mt-1.5">
        <div className="lg:order-2 lg:text-right">
          <div className="text-xs font-medium text-muted">{dday > 0 ? '출발까지' : '오늘 출발'}</div>
          <div className="tnum mt-1.5 text-[52px] leading-[.9] font-extrabold tracking-[-0.045em] text-terra-500">{dday > 0 ? `D-${dday}` : 'D-DAY'}</div>
        </div>
        <div className="text-right lg:order-1 lg:text-left">
          <div className="text-[15px] font-bold lg:text-[26px] lg:font-extrabold lg:tracking-[-0.03em]">4월 26일 ~ 5월 15일</div>
          <div className="mt-0.5 text-xs font-medium text-muted lg:text-sm">5개 도시, 20일</div>
        </div>
      </div>
    </div>
  )
}

function CityCards() {
  return (
    <div className="grid grid-cols-5 gap-3">
      {cities.map((c) => (
        <a key={c.id} href={href('days', c.id)} className="rounded-lg bg-surface px-3 pt-2.5 pb-3.5 shadow-1">
          <CityStamp city={c} className="w-full" />
          <div className="font-serif text-lg font-semibold italic" style={{ color: c.fg }}>{c.nameLocal}</div>
          <div className="text-xs font-medium text-muted">{diffDays(c.checkIn, c.checkOut)}박, {parse(c.checkIn).getMonth() + 1}/{parse(c.checkIn).getDate()}부터</div>
        </a>
      ))}
    </div>
  )
}

function PendingList() {
  const pending = getBookings().filter((b) => b.status === 'todo').slice(0, 3)
  return (
    <Card className="px-4 py-1.5">
      {pending.map((b, i) => (
        <a key={b.id} href={href('bookings', b.id)} className={`flex items-center gap-3 py-2.5 ${i ? 'border-t border-line' : ''}`}>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold">{b.title}</div>
            <div className="text-xs font-medium text-muted">{b.dateNote ?? fmtMDW(b.start)}</div>
          </div>
          <StatusBadge status={b.status} />
        </a>
      ))}
    </Card>
  )
}

function RunLink() {
  return (
    <a href={href('run')} className="flex items-center gap-3.5 rounded-lg bg-surface px-4 py-3.5 shadow-1">
      <IconTile icon={Footprints} className="bg-[#E3F1E8] text-[#2F8A5B]" />
      <div className="min-w-0 flex-1">
        <div className="text-base font-bold">도시별 러닝 코스</div>
        <div className="mt-0.5 text-[13px] text-muted">{runs.length}개 코스, 약도와 기록</div>
      </div>
      <ChevronRight className="size-5 text-muted" />
    </a>
  )
}

function BeforeTrip() {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
      <div>
        <Hero />
        <div className="mt-[22px] lg:hidden"><Summary /></div>
        <SectionTitle href={href('days')} linkLabel="일정 보기">여행 캘린더</SectionTitle>
        <div className="lg:hidden"><TripCalendar onSelect={goDay} onCity={goCityDays} /></div>
        <div className="hidden lg:block"><TripCalendar size="lg" onSelect={goDay} onCity={goCityDays} /></div>
        <div className="hidden lg:block">
          <SectionTitle>도시별로 보기</SectionTitle>
          <CityCards />
        </div>
        <div className="lg:hidden">
          <SectionTitle href={href('map')} linkLabel="지도">여행 경로</SectionTitle>
          <Card className="overflow-hidden px-2 pt-2.5 pb-1"><RouteMap onSelect={goCity} /></Card>
          <SectionTitle>러닝 코스</SectionTitle>
          <RunLink />
          <SectionTitle>음식</SectionTitle>
          <FoodLink />
        </div>
      </div>
      <aside className="hidden flex-col gap-4 pt-2 lg:flex">
        <Summary />
        <Card className="p-2"><RouteMap onSelect={goCity} /></Card>
        <PendingList />
        <RunLink />
        <FoodLink />
      </aside>
    </div>
  )
}

function DuringTrip({ today }: { today: string }) {
  const city = cityOn(today)!
  const stay = stayOn(today)
  const items = itemsOn(today).filter((i) => i.type === 'event' || i.type === 'arrive')
  const planned = Object.values(usePlan()).some((p) => p.date === today)
  const run = places.find((p) => p.cityId === city.id && p.category === 'run')
  const next = getBookings().find((b) => b.start.slice(0, 10) > today && ['train', 'flight'].includes(b.kind))
  const stayNight = stay ? diffDays(stay.start.slice(0, 10), today) + 1 : 0
  const d = parse(today)

  return (
    <div className="mx-auto max-w-[560px]">
      <div className="px-1 pt-2">
        <div className="text-xs font-bold" style={{ color: city.fg }}>여행 {dayNumber(today)}일째</div>
        <div className="mt-2 font-serif text-[40px] leading-none font-medium italic" style={{ color: city.color }}>{city.nameLocal}</div>
        <div className="mt-3.5 flex items-end justify-between">
          <div className="text-[15px] font-bold">{d.getMonth() + 1}월 {d.getDate()}일 {weekday(today)}요일</div>
          {stay && <div className="text-xs font-medium text-muted">{city.name} {stayNight}박째</div>}
        </div>
      </div>

      <SectionTitle href={href('days', today)} linkLabel="일정">오늘 일정</SectionTitle>
      {items.length || planned ? (
        <DayPlan date={today} editing={false} renderBooking={(i) => <EventCard booking={i.booking} />} bookingTitle={(i) => i.booking.title} skipStay />
      ) : (
        <Card className="px-4 py-4 text-sm text-ink-2">아직 정한 일정이 없는 날이에요. 일정에서 가볼 곳을 넣어 보세요.</Card>
      )}

      {stay && (
        <>
          <SectionTitle>오늘 밤 숙소</SectionTitle>
          <StayCard booking={stay} compact />
        </>
      )}

      {run && (
        <>
          <SectionTitle href={href('run', city.id)} linkLabel="러닝">근처에서 달리기</SectionTitle>
          <a href={href('run', run.id)} className="flex items-center gap-3.5 rounded-lg bg-surface px-4 py-3.5 shadow-1">
            <IconTile icon={Footprints} className="bg-[#E3F1E8] text-[#2F8A5B]" />
            <div className="min-w-0 flex-1">
              <div className="text-base font-bold">{run.name}</div>
              <div className="mt-0.5 text-[13px] text-muted">{run.distanceKm}km</div>
            </div>
            <ChevronRight className="size-5 text-muted" />
          </a>
        </>
      )}

      {next && (
        <>
          <SectionTitle>다음 이동</SectionTitle>
          <EventCard booking={next} subtitle={fmtMDW(next.start)} />
        </>
      )}

      <SectionTitle>여행 캘린더</SectionTitle>
      <TripCalendar today={today} onSelect={goDay} onCity={goCityDays} />
    </div>
  )
}

export function Home() {
  const today = todayISO()
  const phase = phaseOf(today)
  if (phase === 'during' && cityOn(today)) return <DuringTrip today={today} />
  return <BeforeTrip />
}

