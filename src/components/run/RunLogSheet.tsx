import { useState } from 'react'
import type { RunCourse } from '../../data/runs'
import { toISO } from '../../lib/date'
import { newId } from '../../lib/store'
import { deleteRunLog, saveRunLog, type Feel, type RunLog } from '../../lib/runlog'
import { PhotoStrip } from '../PhotoStrip'
import { Field, inputClass, Sheet } from '../Sheet'
import { Button, Chip } from '../ui'
import { duration, pace } from './geo'

const FEELS: Feel[] = ['가뿐했어요', '딱 좋았어요', '힘들었어요']

function parseTime(text: string) {
  const parts = text.split(':').map((p) => Number(p) || 0)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return parts[0] * 60
}

export function RunLogSheet({ run, log, onClose }: { run: RunCourse; log?: RunLog; onClose: () => void }) {
  const [id] = useState(() => log?.id ?? `run-${newId()}`)
  const [distance, setDistance] = useState(String(log?.distanceKm ?? run.distanceKm))
  const [time, setTime] = useState(log ? duration(log.seconds) : '')
  const [feel, setFeel] = useState<Feel | undefined>(log?.feel)
  const [date, setDate] = useState(() => log?.date ?? toISO(new Date()))
  const [memo, setMemo] = useState(log?.memo ?? '')
  const km = Number(distance) || 0
  const seconds = parseTime(time)

  const save = () => {
    if (!km || !seconds) return
    saveRunLog({ id, runId: run.id, date, distanceKm: km, seconds, feel, memo: memo.trim() || undefined })
    onClose()
  }

  return (
    <Sheet
      title="달린 기록"
      onClose={onClose}
      onDelete={log ? () => { deleteRunLog(log); onClose() } : undefined}
      footer={
        <>
          <Button variant="soft" onClick={onClose}>취소</Button>
          <Button variant="dark" onClick={save}>저장</Button>
        </>
      }
    >
      <div className="px-1 text-sm font-bold text-ink-2">{run.name}</div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="거리 (km)"><input inputMode="decimal" value={distance} onChange={(e) => setDistance(e.target.value.replace(/[^\d.]/g, ''))} className={`${inputClass} tnum`} /></Field>
        <Field label="시간 (분:초)"><input autoFocus={!log} inputMode="numeric" value={time} onChange={(e) => setTime(e.target.value.replace(/[^\d:]/g, ''))} placeholder="52:30" className={`${inputClass} tnum`} /></Field>
      </div>
      <div className="px-1 text-[13px] text-ink-2">
        페이스 <b className="tnum text-ink">{pace(seconds, km) ? `${pace(seconds, km)}/km` : '시간을 넣으면 계산돼요'}</b>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {FEELS.map((f) => <Chip key={f} active={feel === f} onClick={() => setFeel(feel === f ? undefined : f)} className="h-[30px] px-3 text-xs">{f}</Chip>)}
      </div>
      <Field label="날짜"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></Field>
      <Field label="메모"><textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={2} placeholder="다리 밑에서 사진, 끝나고 에그타르트" className={`${inputClass} resize-none font-normal leading-relaxed`} /></Field>
      <PhotoStrip owner={`runlog:${id}`} compact />
    </Sheet>
  )
}
