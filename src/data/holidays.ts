import { cityById } from './cities'
import type { City, CityId } from './types'

export interface Holiday {
  date: string
  scope: City['country'] | CityId
  name: string
}

export const holidays: Holiday[] = [
  { date: '2027-05-01', scope: '스페인', name: '노동절' },
  { date: '2027-05-01', scope: '포르투갈', name: '노동절' },
  { date: '2027-05-02', scope: 'mad', name: '마드리드 자치주의 날' },
]

export function holidayOn(date: string, cityId?: CityId): Holiday | undefined {
  if (!cityId) return undefined
  const country = cityById[cityId].country
  return holidays.find((h) => h.date === date && (h.scope === cityId || h.scope === country))
}
