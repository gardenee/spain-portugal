import { Bell, Check, Lock, Pencil, PencilLine } from 'lucide-react'
import { useState } from 'react'
import { getBooking } from '../lib/bookings'
import { diffDays, fmtMD, fmtMDW, parse, todayISO } from '../lib/date'
import type { TodoView } from '../lib/todo'
import { cx, EVENT_ICON, TODO_CATEGORY } from './meta'
import { TodoSheet } from './TodoSheet'
import { PhotoStrip } from './PhotoStrip'
import { usePhotos } from '../lib/photos'

const PLAN_START = '2026-11-29'

function longMD(date: string) {
  const d = parse(date)
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

export function TaskCard({ todo: t, onToggle }: { todo: TodoView; onToggle: () => void }) {
  const [editing, setEditing] = useState(false)
  const hasPhotos = usePhotos(`todo:${t.id}`).length > 0
  const sheet = editing && <TodoSheet todo={t} onClose={() => setEditing(false)} />
  const booking = t.bookingId ? getBooking(t.bookingId) : undefined
  const BookingIcon = booking ? EVENT_ICON[booking.kind] : undefined
  const today = todayISO()
  const cat = TODO_CATEGORY[t.category] ?? TODO_CATEGORY['기타']
  const CatIcon = cat.icon

  if (t.status === 'done') {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-white/60 px-4 py-3.5">
        <button onClick={onToggle} aria-label="완료 취소" className="grid size-[26px] shrink-0 place-items-center rounded-[9px] text-white" style={{ background: cat.color }}>
          <Check className="size-4" />
        </button>
        <button onClick={() => setEditing(true)} className="min-w-0 flex-1 text-left text-[15px] font-semibold text-ink-2 line-through decoration-ink-2 decoration-[1.5px]">{t.title}</button>
        <div className="shrink-0 text-xs text-ink-2">{t.doneLabel}</div>
        {sheet}
      </div>
    )
  }

  const waiting = t.status === 'waiting'
  const urgent = t.status === 'urgent' || t.status === 'overdue'
  const start = t.openAt ?? PLAN_START
  const progress = t.dueAt ? Math.min(1, Math.max(0, diffDays(start, today) / Math.max(1, diffDays(start, t.dueAt)))) : 0

  return (
    <div className="rounded-lg bg-surface p-4 shadow-1">
      <div className="grid grid-cols-[auto_1fr_auto] items-start gap-3">
        {waiting ? (
          <span className="mt-px grid size-[26px] place-items-center rounded-[9px] bg-sunken text-ink-2"><Lock className="size-[15px]" /></span>
        ) : (
          <button onClick={onToggle} aria-label="완료로 표시" className="mt-px size-[26px] rounded-[9px] transition active:scale-90" style={{ boxShadow: `inset 0 0 0 2px ${cat.color}` }} />
        )}
        <div className="min-w-0">
          <button onClick={() => setEditing(true)} className={cx('text-left text-[15px] leading-snug font-bold', waiting && 'text-ink-2')}>{t.title}</button>
          <div className="mt-[7px] flex flex-wrap gap-1.5">
            {booking && BookingIcon && (
              <a href={`#/bookings/${booking.id}`} className="inline-flex h-6 items-center gap-1 rounded-lg bg-sunken px-2 text-xs font-semibold text-ink-2">
                <BookingIcon className="size-[13px]" />
                {fmtMDW(booking.start)}
              </a>
            )}
            <span className="inline-flex h-6 items-center gap-1 rounded-lg px-2 text-xs font-bold" style={{ background: cat.tint, color: cat.color }}>
              <CatIcon className="size-[13px]" />
              {t.category}
            </span>
            {t.optional && <span className="inline-flex h-6 items-center rounded-lg bg-sunken px-2 text-xs font-semibold text-ink-2">선택</span>}
            <button onClick={() => setEditing(true)} aria-label="편집" className="inline-flex h-6 items-center gap-1 rounded-lg px-1.5 text-xs font-semibold text-muted">
              <Pencil className="size-3" />편집
            </button>
          </div>
        </div>
        {t.dueAt && (
          <div className="text-right">
            {waiting ? (
              <div className="tnum text-lg leading-none font-extrabold tracking-[-0.03em] text-ink-2">{diffDays(today, t.openAt!)}일 후</div>
            ) : (
              <div className={cx('tnum text-[22px] leading-none font-extrabold tracking-[-0.03em]', urgent && 'text-danger')} style={urgent ? undefined : { color: cat.color }}>
                {t.status === 'overdue' ? `D+${-t.daysLeft!}` : `D-${t.daysLeft}`}
              </div>
            )}
            <div className="mt-1 text-xs whitespace-nowrap text-ink-2">{fmtMD(t.dueAt)} 마감</div>
          </div>
        )}
      </div>

      {t.note && <p className="mt-2.5 ml-[38px] text-[13px] leading-relaxed text-ink-2">{t.note}</p>}
      {t.memo && (
        <p className="mt-2.5 ml-[38px] flex items-start gap-2 rounded-sm px-3 py-2.5 text-[13px] leading-relaxed whitespace-pre-line text-ink-2 shadow-[inset_0_0_0_1.5px_var(--color-line)]">
          <PencilLine className="mt-0.5 size-3.5 shrink-0 text-muted" />
          {t.memo}
        </p>
      )}

      {hasPhotos && <PhotoStrip owner={`todo:${t.id}`} className="mt-2.5 ml-[38px]" />}

      {waiting && t.openAt && (
        <div className="mt-3 ml-[38px] flex items-center gap-1.5 rounded-sm bg-sunken px-3 py-2 text-[13px] font-medium text-ink-2">
          <Bell className="size-[15px]" />
          {longMD(t.openAt)}부터 할 수 있어요
        </div>
      )}

      {!waiting && t.dueAt && (
        <div className="mt-3.5 ml-[38px]">
          <div className={cx('relative h-1.5 rounded-full bg-sunken', urgent && 'text-danger')} style={urgent ? undefined : { color: cat.color }}>
            <b className={cx('absolute inset-y-0 left-0 rounded-full', urgent && 'bg-danger-bg')} style={{ width: `${progress * 100}%`, ...(!urgent && { background: cat.track }) }} />
            <i className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface shadow-[0_0_0_3px_currentColor]" style={{ left: `${progress * 100}%` }} />
          </div>
          <div className="mt-[7px] flex justify-between text-xs text-ink-2">
            <span>{t.status === 'overdue' ? '마감이 지났어요' : '지금 할 수 있어요'}</span>
            <span>{t.status === 'overdue' ? `${-t.daysLeft!}일 지남` : `${t.daysLeft}일 남음`}</span>
          </div>
        </div>
      )}

      {sheet}
    </div>
  )
}
