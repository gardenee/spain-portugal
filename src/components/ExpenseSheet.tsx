import { useState } from 'react'
import type { Expense, ExpenseCategory } from '../data/types'
import { getBookings } from '../lib/bookings'
import { toISO } from '../lib/date'
import { deleteExpense, euro, saveExpense, useEurRate, won } from '../lib/money'
import { EXPENSE_CATEGORY } from './meta'
import { Field, inputClass, Segmented, Sheet } from './Sheet'
import { Button, Chip } from './ui'

const CATEGORIES = Object.keys(EXPENSE_CATEGORY) as ExpenseCategory[]

export function ExpenseSheet({ expense, bookingId, onClose }: { expense?: Expense; bookingId?: string; onClose: () => void }) {
  const { rate } = useEurRate()
  const [currency, setCurrency] = useState<Expense['currency']>(expense?.currency ?? 'EUR')
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
  const [category, setCategory] = useState<ExpenseCategory>(expense?.category ?? '식비')
  const [title, setTitle] = useState(expense?.title ?? '')
  const [date, setDate] = useState(() => expense?.date ?? toISO(new Date()))
  const [method, setMethod] = useState<Expense['method']>(expense?.method ?? '카드')
  const [linked, setLinked] = useState(expense?.bookingId ?? bookingId ?? '')
  const [memo, setMemo] = useState(expense?.memo ?? '')

  const value = Number(amount.replace(/,/g, '')) || 0
  const usedRate = expense?.currency === 'EUR' && currency === 'EUR' && expense.rate ? expense.rate : rate
  const krw = currency === 'EUR' ? value * usedRate : value

  const save = () => {
    if (!value || !title.trim()) return
    saveExpense({
      id: expense?.id,
      title: title.trim(),
      amount: value,
      currency,
      krw: Math.round(krw),
      rate: currency === 'EUR' ? usedRate : undefined,
      category,
      date,
      method,
      bookingId: linked || undefined,
      memo: memo.trim() || undefined,
    })
    onClose()
  }

  return (
    <Sheet
      title={expense ? '쓴 돈 고치기' : '쓴 돈 추가'}
      onClose={onClose}
      onDelete={expense ? () => { deleteExpense(expense); onClose() } : undefined}
      footer={
        <>
          <Button variant="soft" onClick={onClose}>취소</Button>
          <Button variant="dark" onClick={save}>{expense ? '저장' : '추가'}</Button>
        </>
      }
    >
      <div className="flex items-end justify-between gap-3">
        <label className="min-w-0 flex-1">
          <div className="text-xs font-medium text-muted">금액</div>
          <div className="flex items-baseline gap-1">
            <input
              autoFocus={!expense}
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
              placeholder="0"
              className="tnum w-full min-w-0 bg-transparent text-[34px] font-extrabold tracking-[-0.03em] outline-none placeholder:text-line-strong"
            />
            <span className="text-xl font-bold">{currency === 'EUR' ? '€' : '원'}</span>
          </div>
          <div className="tnum text-xs font-medium text-muted">
            {currency === 'EUR' ? `약 ${won(krw)}, 1€ = ${won(usedRate)}` : value ? `약 ${euro(value / rate)}` : '원화로 결제한 금액'}
          </div>
        </label>
        <div className="flex shrink-0 rounded-full bg-sunken p-[3px]">
          {(['EUR', 'KRW'] as const).map((c) => (
            <button key={c} onClick={() => setCurrency(c)} className={`h-[30px] rounded-full px-3.5 text-[13px] font-bold ${currency === c ? 'bg-surface text-ink shadow-1' : 'text-ink-2'}`}>
              {c === 'EUR' ? '€ 유로' : '₩ 원화'}
            </button>
          ))}
        </div>
      </div>
      <div className="scrollbar-none -mx-5 flex gap-1.5 overflow-x-auto px-5">
        {CATEGORIES.map((c) => <Chip key={c} active={category === c} onClick={() => setCategory(c)} className="h-[30px] px-3 text-xs">{c}</Chip>)}
      </div>
      <Field label="내용"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="산 미겔 시장 점심" className={inputClass} /></Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="날짜"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></Field>
        <div className="grid content-center">
          <Segmented value={method} options={[{ value: '카드', label: '카드' }, { value: '현금', label: '현금' }]} onChange={setMethod} />
        </div>
      </div>
      <Field label="예약과 연결">
        <select value={linked} onChange={(e) => setLinked(e.target.value)} className={`${inputClass} appearance-none`}>
          <option value="">연결 안 함</option>
          {getBookings().map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
        </select>
      </Field>
      <Field label="메모"><textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={2} placeholder="같이 먹은 메뉴, 영수증 위치" className={`${inputClass} resize-none font-normal leading-relaxed`} /></Field>
    </Sheet>
  )
}
