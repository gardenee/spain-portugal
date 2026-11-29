import { Clock, Footprints, MessageCircle, ReceiptText, Store, Utensils, Volume2, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { TRIP } from '../data/cities'
import { MEALS, PHRASES, SPEECH_LANG, TIME_ZONE, TIPS, TOPICS, type Country, type Phrase, type Tip, type TipTopic } from '../data/tips'
import { cx } from '../components/meta'
import { Segmented } from '../components/Sheet'
import { Card, Chip, ListTabs } from '../components/ui'
import { todayISO } from '../lib/date'
import { cityOn } from '../lib/trip'

const COUNTRIES: Country[] = ['스페인', '포르투갈']
const TAG: Record<Country, string> = { 스페인: 'bg-[#F8E0E1] text-[#8A2129]', 포르투갈: 'bg-[#E1EAF6] text-[#1F4478]' }
const TONE = { warn: 'bg-warn-bg text-warn', danger: 'bg-danger-bg text-danger' }
const SECTION: Record<TipTopic, { title: string; icon: LucideIcon }> = {
  meal: { title: '밥시간', icon: Utensils },
  closed: { title: '쉬는 시간과 휴일', icon: Store },
  food: { title: '식당에서', icon: ReceiptText },
  move: { title: '다닐 때', icon: Footprints },
  phrase: { title: '알아 두면 좋은 말', icon: MessageCircle },
}

function localTime(country: Country) {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE[country], hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':').map(Number)
  return { h, m, text: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` }
}

function hint(country: Country, hour: number): [string, string] {
  if (country === '스페인') {
    if (hour < 10.5) return ['아침 먹기 좋은 시간이에요', '카페 콘 레체에 빵 한 조각이 기본이에요']
    if (hour < 13.5) return ['점심 전 간식 시간이에요', '점심은 14시부터라 바에서 가볍게 한입']
    if (hour < 16) return ['점심 먹기 좋은 시간이에요', '평일이면 메뉴 델 디아를 찾아보세요']
    if (hour < 20) return ['식당 부엌이 쉬는 시간이에요', '배고프면 타파스 바나 시장으로']
    if (hour < 21) return ['저녁 전에 한 잔 할 시간이에요', '식당 저녁은 21시부터예요']
    if (hour < 23.5) return ['저녁 먹기 좋은 시간이에요', '이제부터 식당이 붐벼요']
    return ['늦은 밤이에요', '바는 아직 열려 있어요']
  }
  if (hour < 10.5) return ['아침 먹기 좋은 시간이에요', '갈랑 한 잔에 에그타르트 어때요']
  if (hour < 12.5) return ['점심 전이에요', '12시 반부터 점심이에요']
  if (hour < 14.5) return ['점심 먹기 좋은 시간이에요', '빵(쿠베르)은 먹으면 돈을 내요']
  if (hour < 19.5) return ['식당 부엌이 쉬는 시간이에요', '카페와 빵집은 열어요']
  if (hour < 21.5) return ['저녁 먹기 좋은 시간이에요', '늦으면 주문을 안 받는 곳이 많아요']
  return ['늦은 밤이에요', '부엌이 닫은 식당이 많아요']
}

function NowCard({ country, during }: { country: Country; during: boolean }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30_000)
    return () => clearInterval(id)
  }, [])
  const city = cityOn(todayISO())
  const t = localTime(country)
  const [title, sub] = during ? hint(country, t.h + t.m / 60) : ['포르투갈은 스페인보다 1시간 느려요', '비행기와 기차 시간을 볼 때 꼭 확인해요']
  return (
    <div className="flex items-center gap-3 rounded-lg bg-ink px-4 py-3.5 text-white">
      <div className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-white/12"><Clock className="size-5" /></div>
      <div className="min-w-0">
        {during && <div className="text-xs font-semibold text-white/70">지금 {city?.country === country ? city.name : country} {t.text}</div>}
        <div className="text-[15px] font-bold">{title}</div>
        <div className="mt-0.5 text-xs text-white/70">{sub}</div>
      </div>
    </div>
  )
}

function MealBars({ country }: { country: Country }) {
  const { blocks, note } = MEALS[country]
  const pos = (h: number) => `${((h - 8) / 16) * 100}%`
  return (
    <Card className="px-4 py-3.5">
      <div className="ml-[60px] flex justify-between text-[10px] text-muted">{[8, 12, 16, 20, 24].map((h) => <span key={h}>{h === 8 ? '8시' : h}</span>)}</div>
      <div className="mt-1.5 grid grid-cols-[52px_1fr] items-center gap-2">
        <span className="text-xs font-bold text-ink-2">{country}</span>
        <div className="relative h-7 overflow-hidden rounded-[8px] bg-sunken">
          {blocks.map((b) => (
            <i
              key={b.label}
              className={cx('absolute inset-y-0 flex items-center justify-center rounded-[6px] text-[10.5px] font-bold not-italic', b.shut ? 'text-muted' : 'bg-terra-100 text-terra-600')}
              style={{ left: pos(b.from), width: `calc(${pos(b.to)} - ${pos(b.from)})`, ...(b.shut ? { background: 'repeating-linear-gradient(135deg,transparent 0 5px,rgba(34,30,25,.08) 5px 7px)' } : {}) }}
            >
              {b.label}
            </i>
          ))}
        </div>
      </div>
      <p className="mt-3 text-[12.5px] leading-normal text-ink-2">{note}</p>
    </Card>
  )
}

function CountryTag({ country }: { country?: Country }) {
  if (!country) return null
  return <span className={cx('ml-1.5 inline-flex h-5 items-center rounded-full px-1.5 align-[1px] text-[10.5px] font-extrabold', TAG[country])}>{country}</span>
}

function TipList({ tips }: { tips: Tip[] }) {
  if (!tips.length) return null
  return (
    <Card className="overflow-hidden">
      {tips.map(({ id, icon: Icon, tone, title, body, country }, i) => (
        <div key={id} className={cx('flex gap-3 px-3.5 py-3', i > 0 && 'border-t border-line')}>
          <div className={cx('grid size-[34px] shrink-0 place-items-center rounded-[11px]', tone ? TONE[tone] : 'bg-sunken text-ink-2')}><Icon className="size-[17px]" /></div>
          <div className="min-w-0">
            <div className="text-sm font-bold">{title}<CountryTag country={country} /></div>
            <p className="mt-0.5 text-[12.5px] leading-normal text-ink-2">{body}</p>
          </div>
        </div>
      ))}
    </Card>
  )
}

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

function speak(p: Phrase) {
  const u = new SpeechSynthesisUtterance(p.local.split(' / ')[0])
  u.lang = SPEECH_LANG[p.country]
  const voices = speechSynthesis.getVoices()
  const voice = voices.find((v) => v.lang.replace('_', '-') === u.lang) ?? voices.find((v) => v.lang.startsWith(u.lang.slice(0, 2)))
  if (voice) u.voice = voice
  u.rate = 0.9
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}

function PhraseList({ title, phrases }: { title?: string; phrases: Phrase[] }) {
  if (!phrases.length) return null
  return (
    <>
      {title && <div className="mx-1 mt-4 mb-2 text-[13px] font-bold text-ink-2">{title}</div>}
      <Card className="overflow-hidden">
        {phrases.map((p, i) => (
          <div key={p.id} className={cx('flex items-center gap-3 px-3.5 py-3', i > 0 && 'border-t border-line')}>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-muted">{p.ko}</div>
              <div className="text-base font-extrabold tracking-[-0.01em]">{p.local}</div>
              <div className="text-[12.5px] text-ink-2">{p.say}</div>
            </div>
            {canSpeak && (
              <button onClick={() => speak(p)} aria-label={`${p.local} 듣기`} className="grid size-[34px] shrink-0 place-items-center rounded-full text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)] active:scale-95">
                <Volume2 className="size-4" />
              </button>
            )}
          </div>
        ))}
      </Card>
    </>
  )
}

function Section({ topic, children }: { topic: TipTopic; children: ReactNode }) {
  const { title, icon: Icon } = SECTION[topic]
  return (
    <section>
      <h2 className="mx-1 mt-6 mb-2.5 flex items-center gap-2 text-[15px] font-extrabold"><Icon className="size-[18px] text-terra-500" />{title}</h2>
      {children}
    </section>
  )
}

export function Tips() {
  const today = todayISO()
  const during = today >= TRIP.start && today <= TRIP.end
  const [country, setCountry] = useState<Country>(cityOn(today)?.country ?? '스페인')
  const [topic, setTopic] = useState<TipTopic | 'all'>('all')
  const show = (t: TipTopic) => topic === 'all' || topic === t
  const tips = (t: TipTopic) => TIPS.filter((x) => x.topic === t && (!x.country || x.country === country))
  const phrases = (t: Phrase['topic']) => PHRASES.filter((p) => p.topic === t && p.country === country)

  return (
    <div className="mx-auto max-w-[560px]">
      <ListTabs current="tips" />
      <Segmented value={country} onChange={setCountry} options={COUNTRIES.map((c) => ({ value: c, label: c }))} />
      <div className="scrollbar-none -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 py-0.5">
        <Chip active={topic === 'all'} onClick={() => setTopic('all')} className="h-8 px-3 text-[12.5px]">전체</Chip>
        {TOPICS.map((t) => <Chip key={t.id} active={topic === t.id} onClick={() => setTopic(t.id)} className="h-8 px-3 text-[12.5px]">{t.label}</Chip>)}
      </div>

      {topic === 'all' && <div className="mt-3.5"><NowCard country={country} during={during} /></div>}

      {show('meal') && <Section topic="meal"><MealBars country={country} /><div className="mt-2.5"><TipList tips={tips('meal')} /></div></Section>}
      {show('closed') && <Section topic="closed"><TipList tips={tips('closed')} /></Section>}
      {show('food') && <Section topic="food"><TipList tips={tips('food')} /><PhraseList title="커피와 주문" phrases={phrases('food')} /></Section>}
      {show('move') && <Section topic="move"><TipList tips={tips('move')} /></Section>}
      {show('phrase') && <Section topic="phrase"><TipList tips={tips('phrase')} /><div className="mt-2.5"><PhraseList phrases={phrases('phrase')} /></div></Section>}
    </div>
  )
}
