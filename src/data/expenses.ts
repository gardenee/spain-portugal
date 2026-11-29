import type { Expense } from './types'

// 예약할 때 이미 낸 돈. 앱에서 고치면 공유 저장소의 값이 우선해요.
export const expenses: Expense[] = [
  { id: 'exp-flight', title: '왕복 항공권 2인', amount: 3_969_600, currency: 'KRW', krw: 3_969_600, category: '항공', date: '2026-11-29', method: '카드', bookingId: 'flight-out' },
  { id: 'exp-stay-mad', title: '쁘띠 팰리스 트리발 3박', amount: 673_233, currency: 'KRW', krw: 673_233, category: '숙소', date: '2026-11-29', method: '카드', bookingId: 'stay-mad' },
]
