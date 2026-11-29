import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CalendarArrowUp, Ellipsis, GripVertical, Lock, MapPin, MinusCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { href } from '../../lib/router'
import { moveToDay, removeFromDay, reorder, type DayEntry } from '../../lib/plan'
import type { DayItem } from '../../lib/trip'
import { cx } from '../meta'
import { PlaceBody, PlaceTile } from './PlaceLine'
import { DatePickSheet } from './PlanSheets'

type PlaceEntry = Extract<DayEntry, { type: 'place' }>

function SortableRow({ entry, date, menuOpen, onMenu, children }: { entry: DayEntry; date: string; menuOpen: boolean; onMenu: () => void; children?: ReactNode }) {
  const fixed = entry.type === 'booking'
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: entry.key, disabled: fixed })
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cx('relative', isDragging ? 'z-10' : menuOpen && 'z-20')}>
      {fixed ? (
        <div className="flex items-center gap-3 rounded-lg bg-sunken px-3.5 py-3">
          <Lock className="size-4 shrink-0 text-line-strong" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-bold text-ink-2">{children}</div>
            <div className="text-xs text-muted">예약이라 자리가 고정돼요</div>
          </div>
        </div>
      ) : (
        <div className={cx('flex items-center gap-3 rounded-lg bg-surface py-3 pr-2 pl-1.5 transition-[box-shadow,transform]', isDragging ? 'scale-[1.02] -rotate-1 shadow-[0_14px_34px_rgba(34,30,25,.22)]' : 'shadow-1')}>
          <button ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label="끌어서 순서 바꾸기" className={cx('grid h-9 w-7 shrink-0 cursor-grab touch-none place-items-center', isDragging ? 'text-ink-2' : 'text-line-strong')}>
            <GripVertical className="size-5" />
          </button>
          <PlaceTile place={entry.place} />
          <PlaceBody place={entry.place} date={date} />
          <button onClick={onMenu} aria-label="메뉴" className={cx('grid size-[30px] shrink-0 place-items-center rounded-full text-muted', menuOpen && 'bg-sunken text-ink')}>
            <Ellipsis className="size-5" />
          </button>
        </div>
      )}
    </div>
  )
}

function Menu({ entry, onMove, onClose }: { entry: PlaceEntry; onMove: () => void; onClose: () => void }) {
  const item = 'flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-sm font-semibold hover:bg-sunken [&_svg]:size-[18px]'
  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <div className="absolute top-[calc(100%+6px)] right-0 z-30 w-[190px] rounded-2xl bg-surface p-1.5 shadow-2">
        <button className={item} onClick={() => { onClose(); onMove() }}><CalendarArrowUp className="text-ink-2" />다른 날로 옮기기</button>
        <a className={item} href={href('map', entry.place.id)}><MapPin className="text-ink-2" />지도에서 보기</a>
        <button className={cx(item, 'text-danger')} onClick={() => { onClose(); removeFromDay(entry.id, entry.plan, entry.place.name) }}><MinusCircle />일정에서 빼기</button>
      </div>
    </>
  )
}

export default function DayPlanEditor({ date, entries, bookingTitle }: { date: string; entries: DayEntry[]; bookingTitle: (item: DayItem) => string }) {
  const [menu, setMenu] = useState<string | null>(null)
  const [moving, setMoving] = useState<PlaceEntry | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 80, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const onEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) reorder(entries, String(active.id), String(over.id))
  }

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={() => setMenu(null)} onDragEnd={onEnd}>
        <SortableContext items={entries.map((e) => e.key)} strategy={verticalListSortingStrategy}>
          <div className="grid gap-2">
            {entries.map((e) => (
              <div key={e.key} className="relative">
                <SortableRow entry={e} date={date} menuOpen={menu === e.key} onMenu={() => setMenu(menu === e.key ? null : e.key)}>
                  {e.type === 'booking' && bookingTitle(e.item)}
                </SortableRow>
                {menu === e.key && e.type === 'place' && <Menu entry={e} onMove={() => setMoving(e)} onClose={() => setMenu(null)} />}
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {moving && (
        <DatePickSheet
          place={moving.place}
          title={`${moving.place.name}, 언제로 옮길까요?`}
          exclude={date}
          onPick={(d) => moveToDay(moving.id, moving.plan, d)}
          onClose={() => setMoving(null)}
        />
      )}
    </>
  )
}
