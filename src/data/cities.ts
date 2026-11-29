import type { City, CityId } from './types'

export const TRIP = {
  start: '2027-04-26',
  end: '2027-05-15',
  calendarStart: '2027-04-26',
  calendarWeeks: 3,
}

export const cities: City[] = [
  { id: 'bcn', name: '바르셀로나', nameLocal: 'Barcelona', country: '스페인', color: '#E2683C', bg: '#FCE7DD', fg: '#9A3A16', on: '#F59B79', center: [41.3874, 2.1686], zoom: 13, checkIn: '2027-04-26', checkOut: '2027-05-01', label: { anchor: 'end', dx: -18, dy: -14 } },
  { id: 'mad', name: '마드리드', nameLocal: 'Madrid', country: '스페인', color: '#B3343C', bg: '#F8E0E1', fg: '#8A2129', on: '#F2939A', center: [40.4168, -3.7038], zoom: 13, checkIn: '2027-05-01', checkOut: '2027-05-04', label: { anchor: 'start', dx: 13, dy: 22 } },
  { id: 'opo', name: '포르투', nameLocal: 'Porto', country: '포르투갈', color: '#2C5DA3', bg: '#E1EAF6', fg: '#1F4478', on: '#9BBDF0', center: [41.1456, -8.611], zoom: 14, checkIn: '2027-05-04', checkOut: '2027-05-08', label: { anchor: 'end', dx: -13, dy: 5 } },
  { id: 'lis', name: '리스본', nameLocal: 'Lisboa', country: '포르투갈', color: '#E0A42A', bg: '#FBEFD2', fg: '#7D5A0E', on: '#F3CA6E', center: [38.712, -9.139], zoom: 13, checkIn: '2027-05-08', checkOut: '2027-05-11', label: { anchor: 'end', dx: -13, dy: 5 } },
  { id: 'agp', name: '말라가', nameLocal: 'Málaga', country: '스페인', color: '#2D8C80', bg: '#DDF0ED', fg: '#1C6359', on: '#80D2C5', center: [36.72, -4.419], zoom: 14, checkIn: '2027-05-11', checkOut: '2027-05-14', label: { anchor: 'start', dx: 13, dy: 18 } },
]

export const ROUTE: { from: CityId; to: CityId; mode: 'train' | 'flight'; faded?: boolean }[] = [
  { from: 'bcn', to: 'mad', mode: 'train' },
  { from: 'mad', to: 'opo', mode: 'flight' },
  { from: 'opo', to: 'lis', mode: 'train' },
  { from: 'lis', to: 'agp', mode: 'flight' },
  { from: 'agp', to: 'mad', mode: 'train', faded: true },
]

export const cityById = Object.fromEntries(cities.map((c) => [c.id, c])) as Record<CityId, City>

export function cityOnNight(date: string): City | undefined {
  return cities.find((c) => date >= c.checkIn && date < c.checkOut)
}

export function nights(city: City): number {
  return Math.round((Date.parse(city.checkOut) - Date.parse(city.checkIn)) / 86_400_000)
}
