export type LatLng = [number, number]

export type CityId = 'bcn' | 'mad' | 'opo' | 'lis' | 'agp'

export interface City {
  id: CityId
  name: string
  nameLocal: string
  country: '스페인' | '포르투갈'
  color: string
  bg: string
  fg: string
  on: string
  label: { anchor: 'start' | 'end'; dx: number; dy: number }
  center: LatLng
  zoom: number
  checkIn: string
  checkOut: string
}

export type PlaceCategory = 'stay' | 'sight' | 'food' | 'run' | 'transit' | 'event' | 'daytrip' | 'etc'

export interface Place {
  id: string
  cityId: CityId
  townId?: string
  category: PlaceCategory
  name: string
  nameLocal?: string
  latlng: LatLng
  address?: string
  note?: string
  kind?: string
  closed?: string
  price?: string
  mustTry?: string
  reserve?: boolean
  dishes?: string[]
  stops?: { name: string; nameLocal?: string; note?: string }[]
  custom?: boolean
  travel?: string
  path?: LatLng[]
  distanceKm?: number
}

export type BookingKind = 'flight' | 'stay' | 'train' | 'match' | 'tour' | 'show'

export type BookingStatus = 'booked' | 'todo' | 'tbd'

export interface BookingField {
  label: string
  value: string
}

export interface FlightInfo {
  code: string
  codeNote?: string
  from: string
  to: string
  fromName: string
  toName: string
  seat: string
  passengers: string[]
}

export interface TrainInfo {
  fromCity: CityId
  toCity: CityId
  fromStation: string
  toStation: string
  duration?: string
  passengers: string[]
  operator?: string
  number?: string
  arrive?: string
  carriage?: string
  seats?: string
  class?: string
}

export type Amenity = 'wifi' | 'internet' | 'nosmoking' | 'pickup' | 'luggage' | 'terrace' | 'window' | 'kitchen' | 'aircon' | 'elevator' | 'washer'

export interface StayInfo {
  room?: string
  beds?: string
  size?: string
  breakfast?: string
  refund?: string
  amenities?: Amenity[]
}

export interface Booking {
  id: string
  kind: BookingKind
  status: BookingStatus
  title: string
  short: string
  subtitle?: string
  start: string
  end?: string
  dateNote?: string
  cityId?: CityId
  placeId?: string
  fromPlaceId?: string
  toPlaceId?: string
  phone?: string
  flight?: FlightInfo
  train?: TrainInfo
  checkIn?: string
  checkOut?: string
  stay?: StayInfo
  fields?: BookingField[]
  note?: string
  links?: { label: string; url: string }[]
}

export type TodoCategory = '교통' | '티켓' | '서류' | '준비물' | '숙소' | '기타'

export interface Todo {
  id: string
  title: string
  category: TodoCategory
  openAt?: string
  dueAt?: string
  bookingId?: string
  note?: string
  link?: string
  optional?: boolean
}

export type ExpenseCategory = '항공' | '숙소' | '교통' | '식비' | '입장권' | '쇼핑' | '기타'

export interface Expense {
  id: string
  title: string
  amount: number
  currency: 'EUR' | 'KRW'
  krw: number
  rate?: number
  category: ExpenseCategory
  date: string
  method: '카드' | '현금'
  bookingId?: string
  memo?: string
}
