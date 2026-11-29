import { useEffect, useMemo, useState } from 'react'
import { expenses as baseExpenses } from '../data/expenses'
import type { Expense } from '../data/types'
import { hideItem, unhideItem, useHiddenIds } from './hidden'
import { newId, put, useEntries } from './store'
import { showToast } from './toast'

const KIND = 'expense'
const RATE_KEY = 'hm:eur-krw'
const FALLBACK_RATE = 1460

interface CachedRate {
  rate: number
  date: string
  fetchedAt: string
}

function readRate(): CachedRate | undefined {
  try {
    const raw = localStorage.getItem(RATE_KEY)
    return raw ? (JSON.parse(raw) as CachedRate) : undefined
  } catch {
    return undefined
  }
}

export function useEurRate() {
  const [cached, setCached] = useState<CachedRate | undefined>(readRate)

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    if (cached && cached.fetchedAt === today) return
    if (!navigator.onLine) return
    fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=KRW')
      .then((r) => r.json())
      .then((d: { date: string; rates: { KRW: number } }) => {
        const next = { rate: d.rates.KRW, date: d.date, fetchedAt: today }
        try {
          localStorage.setItem(RATE_KEY, JSON.stringify(next))
        } catch {
          /* storage unavailable */
        }
        setCached(next)
      })
      .catch(() => undefined)
  }, [cached])

  return { rate: cached?.rate ?? FALLBACK_RATE, date: cached?.date, live: !!cached }
}

export function useExpenses(): Expense[] {
  const stored = useEntries<Expense>(KIND)
  const hidden = useHiddenIds('expense')
  return useMemo(() => {
    const byId = new Map<string, Expense>()
    for (const e of baseExpenses) byId.set(e.id, e)
    for (const e of Object.values(stored)) byId.set(e.id, e)
    return [...byId.values()].filter((e) => !hidden.has(e.id)).sort((a, b) => b.date.localeCompare(a.date))
  }, [stored, hidden])
}

export function saveExpense(expense: Omit<Expense, 'id'> & { id?: string }) {
  const id = expense.id ?? `e-${newId()}`
  put<Expense>(KIND, id, { ...expense, id })
}

export function deleteExpense(expense: Expense) {
  hideItem('expense', expense.id)
  showToast(`'${expense.title}'을 삭제했어요`, { label: '되돌리기', run: () => unhideItem('expense', expense.id) })
}

export const won = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`
export const euro = (n: number) => `${n.toLocaleString('ko-KR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}€`
