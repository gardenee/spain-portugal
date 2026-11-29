import { ChevronLeft, Flag, Footprints, Map as MapIcon, Navigation, PencilLine, Route, Sunrise, TramFront } from 'lucide-react'
import { useState } from 'react'
import { cities, cityById } from '../data/cities'
import { runById, runs, type Difficulty, type RunCourse } from '../data/runs'
import type { CityId } from '../data/types'
import { ElevationProfile, RunSketch } from '../components/run/RunSketch'
import { RunLogSheet } from '../components/run/RunLogSheet'
import { duration, kmAlong, pace } from '../components/run/geo'
import { Badge, Button, Card, Chip, LinkButton, PageTitle } from '../components/ui'
import { parse, todayISO, weekday } from '../lib/date'
import { mapsDirectionsUrl, runRouteUrl } from '../lib/maps'
import { href } from '../lib/router'
import { useRunLogs, type RunLog } from '../lib/runlog'
import { cityOn } from '../lib/trip'

const DIFF: Record<Difficulty, string> = {
  쉬움: 'bg-ok-bg text-ok',
  보통: 'bg-warn-bg text-warn',
  어려움: 'bg-danger-bg text-danger',
}
const DIFF_TEXT: Record<Difficulty, string> = { 쉬움: 'text-ok', 보통: 'text-warn', 어려움: 'text-danger' }

const longDate = (date: string) => {
  const d = parse(date)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${weekday(date)}요일`
}

function LogRow({ log, onOpen }: { log: RunLog; onOpen: () => void }) {
  const run = runById[log.runId]
  return (
    <button onClick={onOpen} className="flex w-full items-center gap-3 px-3.5 py-3 text-left">
      <div className="grid size-[38px] shrink-0 place-items-center rounded-[12px] bg-[#E3F1E8] text-[#2F8A5B]"><Footprints className="size-[18px]" /></div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold">{run?.name ?? '코스'}</div>
        <div className="text-xs text-muted">{longDate(log.date)}{log.feel ? `, ${log.feel}` : ''}</div>
      </div>
      <div className="shrink-0 text-right">
        <div className="tnum text-[15px] font-extrabold">{log.distanceKm}km</div>
        <div className="tnum text-xs text-muted">{duration(log.seconds)}, {pace(log.seconds, log.distanceKm)}/km</div>
      </div>
    </button>
  )
}

function Logs({ logs, title }: { logs: RunLog[]; title: string }) {
  const [open, setOpen] = useState<RunLog | null>(null)
  if (!logs.length) return null
  return (
    <section className="mt-6">
      <div className="mx-1 mb-2.5 flex items-center gap-2 text-[15px] font-bold">
        {title}
        <span className="grid h-[22px] min-w-[22px] place-items-center rounded-full bg-sunken px-1.5 text-xs font-bold text-ink-2">{logs.length}</span>
      </div>
      <Card className="p-0.5">
        {logs.map((l, i) => (
          <div key={l.id} className={i ? 'border-t border-line' : ''}>
            <LogRow log={l} onOpen={() => setOpen(l)} />
          </div>
        ))}
      </Card>
      {open && runById[open.runId] && <RunLogSheet run={runById[open.runId]} log={open} onClose={() => setOpen(null)} />}
    </section>
  )
}

function CourseCard({ run }: { run: RunCourse }) {
  return (
    <a href={href('run', run.id)} className="flex items-center gap-3.5 rounded-lg bg-surface p-3 shadow-1">
      <div className="w-[120px] shrink-0 overflow-hidden rounded-[14px]"><RunSketch run={run} width={120} detail={false} /></div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <Badge className={DIFF[run.difficulty]}>{run.difficulty}</Badge>
          <span className="text-xs font-medium text-muted">{run.loop ? '한 바퀴' : '편도'}</span>
        </div>
        <div className="mt-1.5 text-[15px] leading-snug font-bold">{run.name}</div>
        <div className="mt-1 flex gap-3 text-[12.5px] text-ink-2">
          <span><b className="tnum font-extrabold text-ink">{run.distanceKm}km</b></span>
          <span>오르막 <b className="tnum font-extrabold text-ink">{run.ascent}m</b></span>
        </div>
      </div>
    </a>
  )
}

function RunList({ cityParam }: { cityParam?: CityId }) {
  const today = todayISO()
  const [cityId, setCityId] = useState<CityId>(cityParam ?? cityOn(today)?.id ?? 'bcn')
  const logs = useRunLogs()
  const list = runs.filter((r) => r.cityId === cityId)
  return (
    <div className="mx-auto max-w-[560px]">
      <PageTitle>러닝</PageTitle>
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5">
        {cities.map((c) => <Chip key={c.id} activeText={c.on} active={c.id === cityId} onClick={() => setCityId(c.id)}>{c.name}</Chip>)}
      </div>
      <div className="mt-3.5 grid gap-2.5">{list.map((r) => <CourseCard key={r.id} run={r} />)}</div>
      <Logs logs={logs} title="우리 기록" />
    </div>
  )
}

function RunDetail({ run }: { run: RunCourse }) {
  const city = cityById[run.cityId]
  const [logging, setLogging] = useState(false)
  const logs = useRunLogs(run.id)
  const minutes = Math.round(run.distanceKm * 8)
  const vps = run.viewpoints.map((v) => ({ ...v, km: kmAlong(run.path, v.latlng) })).sort((a, b) => a.km - b.km)

  return (
    <div className="mx-auto max-w-[560px]">
      <a href={href('run', run.cityId)} className="-ml-1 inline-flex h-9 items-center gap-0.5 text-[13px] font-semibold text-ink-2">
        <ChevronLeft className="size-[18px]" />{city.name} 러닝
      </a>
      <h1 className="mt-1 px-1 text-[22px] leading-tight font-extrabold tracking-[-0.02em]">{run.name}</h1>
      <p className="mt-1.5 px-1 text-[13.5px] leading-relaxed text-ink-2">{run.summary}</p>

      <a href={href('map', run.id)} className="mt-3.5 block rounded-[24px] bg-surface p-1.5 shadow-1" aria-label="지도에서 크게 보기">
        <RunSketch run={run} />
      </a>

      <div className="mt-2.5 grid grid-cols-4 gap-2">
        {[
          ['거리', `${run.distanceKm}km`, ''],
          ['오르막', `${run.ascent}m`, ''],
          ['난이도', run.difficulty, DIFF_TEXT[run.difficulty]],
          ['예상', `${minutes}분`, ''],
        ].map(([k, v, c]) => (
          <div key={k} className="rounded-md bg-surface px-3 py-2.5 shadow-1">
            <div className="text-xs font-medium text-muted">{k}</div>
            <div className={`tnum mt-0.5 text-lg font-extrabold tracking-[-0.02em] ${c}`}>{v}</div>
          </div>
        ))}
      </div>

      <Card className="mt-2.5 px-3.5 py-3">
        <div className="mb-1 text-xs font-medium text-muted">높낮이</div>
        <ElevationProfile run={run} />
      </Card>

      <Card className="mt-2.5 grid gap-2.5 px-4 py-3.5 text-[13.5px]">
        <div className="flex items-start gap-2"><Flag className="mt-0.5 size-4 shrink-0 text-muted" /><span><b>출발</b> {run.start.name}, {run.start.how}</span></div>
        {run.back && <div className="flex items-start gap-2"><TramFront className="mt-0.5 size-4 shrink-0 text-muted" /><span><b>돌아오기</b> {run.back}</span></div>}
        <div className="flex items-start gap-2"><Sunrise className="mt-0.5 size-4 shrink-0 text-muted" /><span><b>추천</b> {run.best}</span></div>
        <div className="flex items-start gap-2"><Footprints className="mt-0.5 size-4 shrink-0 text-muted" /><span><b>노면</b> {run.surface}</span></div>
      </Card>

      <Card className="mt-2.5 px-3.5 py-1">
        {vps.map((v, i) => (
          <div key={v.name} className={`grid grid-cols-[24px_1fr_auto] items-center gap-2.5 py-2.5 ${i ? 'border-t border-line' : ''}`}>
            <span className="grid size-6 place-items-center rounded-full bg-terra-500 text-xs font-extrabold text-white">{i + 1}</span>
            <div>
              <div className="text-sm font-bold">{v.name}</div>
              {v.note && <div className="text-xs text-muted">{v.note}</div>}
            </div>
            <span className="tnum text-xs text-muted">{v.km.toFixed(1)}km</span>
          </div>
        ))}
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="dark" onClick={() => setLogging(true)}><PencilLine />달린 기록 남기기</Button>
        <LinkButton variant="soft" href={mapsDirectionsUrl({ id: run.id, cityId: run.cityId, category: 'run', name: run.start.name, latlng: run.path[0] })}><Navigation />출발점 길찾기</LinkButton>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <LinkButton size="sm" href={href('map', run.id)} external={false}><MapIcon />지도에서 크게</LinkButton>
        <LinkButton size="sm" href={runRouteUrl({ id: run.id, cityId: run.cityId, category: 'run', name: run.name, latlng: run.path[0], path: run.path })}><Route />구글맵 코스</LinkButton>
      </div>

      <Logs logs={logs} title="이 코스 기록" />
      {logging && <RunLogSheet run={run} onClose={() => setLogging(false)} />}
    </div>
  )
}

export function Run({ param }: { param?: string }) {
  if (param && runById[param]) return <RunDetail run={runById[param]} />
  return <RunList cityParam={param && param in cityById ? (param as CityId) : undefined} />
}
