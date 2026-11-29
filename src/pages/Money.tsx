import { Link2, Plus } from 'lucide-react'
import { useState } from 'react'
import type { Expense, ExpenseCategory } from '../data/types'
import { ExpenseSheet } from '../components/ExpenseSheet'
import { HiddenList } from '../components/HiddenList'
import { EXPENSE_CATEGORY } from '../components/meta'
import { Segmented } from '../components/Sheet'
import { Button, PageTitle } from '../components/ui'
import { getBooking } from '../lib/bookings'
import { parse, weekday } from '../lib/date'
import { unhideItem, useHiddenIds } from '../lib/hidden'
import { euro, useEurRate, useExpenses, won } from '../lib/money'
import { expenses as baseExpenses } from '../data/expenses'
import { useEntries } from '../lib/store'

type View = 'date' | 'all' | 'category'

function longDate(date: string) {
  const d = parse(date)
  return `${d.getFullYear() !== 2027 ? `${d.getFullYear()}년 ` : ''}${d.getMonth() + 1}월 ${d.getDate()}일 ${weekday(date)}요일`
}

function Row({ e, onOpen }: { e: Expense; onOpen: () => void }) {
  const meta = EXPENSE_CATEGORY[e.category]
  const Icon = meta.icon
  const booking = e.bookingId ? getBooking(e.bookingId) : undefined
  return (
    <button onClick={onOpen} className="flex w-full items-center gap-3 rounded-[14px] p-2.5 text-left">
      <div className="grid size-[38px] shrink-0 place-items-center rounded-[12px]" style={{ background: meta.tint, color: meta.color }}>
        <Icon className="size-[18px]" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14.5px] font-bold">{e.title}</div>
        {booking ? (
          <span className="mt-1 inline-flex h-6 max-w-full items-center gap-1 truncate rounded-lg bg-sunken px-2 text-xs font-semibold text-ink-2">
            <Link2 className="size-3 shrink-0" />{booking.title}
          </span>
        ) : (
          e.memo && <div className="mt-0.5 truncate text-xs text-muted">{e.memo}</div>
        )}
      </div>
      <div className="shrink-0 text-right">
        <div className="tnum text-[15px] font-extrabold">{e.currency === 'EUR' ? euro(e.amount) : won(e.amount)}</div>
        <div className="tnum text-[11.5px] text-muted">{e.currency === 'EUR' ? won(e.krw) : e.method}</div>
      </div>
    </button>
  )
}

function Group({ title, total, items, onOpen }: { title: string; total?: number; items: Expense[]; onOpen: (e: Expense) => void }) {
  return (
    <section className="mt-[22px]">
      <div className="mx-1 mb-2.5 flex items-baseline gap-2 text-[15px] font-bold">
        {title}
        {total !== undefined && <span className="tnum ml-auto text-[13px] font-bold text-ink-2">{won(total)}</span>}
      </div>
      <div className="rounded-lg bg-surface p-1 shadow-1">
        {items.map((e, i) => (
          <div key={e.id} className={i ? 'border-t border-line' : ''}><Row e={e} onOpen={() => onOpen(e)} /></div>
        ))}
      </div>
    </section>
  )
}

export function Money() {
  const list = useExpenses()
  const { rate, date: rateDate, live } = useEurRate()
  const [view, setView] = useState<View>('date')
  const [editing, setEditing] = useState<Expense | 'new' | null>(null)
  const hidden = useHiddenIds('expense')
  const stored = useEntries<Expense>('expense')

  const total = list.reduce((sum, e) => sum + e.krw, 0)
  const byCategory = (Object.keys(EXPENSE_CATEGORY) as ExpenseCategory[])
    .map((c) => ({ c, items: list.filter((e) => e.category === c), sum: list.filter((e) => e.category === c).reduce((s, e) => s + e.krw, 0) }))
    .sort((a, b) => b.sum - a.sum)
  const dates = [...new Set(list.map((e) => e.date))]
  const hiddenItems = [...baseExpenses, ...Object.values(stored)].filter((e) => hidden.has(e.id)).map((e) => ({ id: e.id, title: e.title }))

  return (
    <div className="mx-auto max-w-[560px]">
      <PageTitle right={<Button variant="primary" size="sm" onClick={() => setEditing('new')}><Plus />추가</Button>}>가계부</PageTitle>

      <div className="rounded-xl bg-surface p-5 shadow-1">
        <div className="text-xs font-medium text-muted">지금까지 쓴 돈</div>
        <div className="tnum mt-1 text-[40px] leading-tight font-extrabold tracking-[-0.03em]">
          {Math.round(total).toLocaleString('ko-KR')}<span className="ml-0.5 text-xl font-bold">원</span>
        </div>
        <div className="mt-0.5 text-xs font-medium text-muted">
          1€ = {won(rate)}{live && rateDate ? `, ${parse(rateDate).getMonth() + 1}월 ${parse(rateDate).getDate()}일 기준` : ', 예상 환율'}
        </div>
        {total > 0 && (
          <div className="mt-3.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
            {byCategory.filter((g) => g.sum > 0).map((g) => <span key={g.c} style={{ flex: g.sum, background: EXPENSE_CATEGORY[g.c].color }} />)}
          </div>
        )}
        <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
          {byCategory.slice(0, 6).map((g) => (
            <div key={g.c} className="flex items-center gap-2">
              <i className="size-2.5 rounded-[3px]" style={{ background: EXPENSE_CATEGORY[g.c].color }} />
              {g.c}
              <b className="tnum ml-auto font-bold">{Math.round(g.sum).toLocaleString('ko-KR')}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Segmented value={view} options={[{ value: 'date', label: '날짜별' }, { value: 'all', label: '전체' }, { value: 'category', label: '항목별' }]} onChange={setView} />
      </div>

      {list.length === 0 && <p className="mt-6 px-1 text-sm text-ink-2">아직 기록한 내역이 없어요. 오른쪽 위 추가 버튼으로 시작해 보세요.</p>}

      {view === 'date' &&
        dates.map((d) => {
          const items = list.filter((e) => e.date === d)
          return <Group key={d} title={longDate(d)} total={items.reduce((s, e) => s + e.krw, 0)} items={items} onOpen={setEditing} />
        })}
      {view === 'all' && list.length > 0 && <Group title={`전체 ${list.length}건`} items={list} onOpen={setEditing} />}
      {view === 'category' &&
        byCategory.filter((g) => g.items.length).map((g) => <Group key={g.c} title={g.c} total={g.sum} items={g.items} onOpen={setEditing} />)}

      <HiddenList label="내역" items={hiddenItems} onRestore={(id) => unhideItem('expense', id)} />

      {editing && <ExpenseSheet expense={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
