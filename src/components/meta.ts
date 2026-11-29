import {
  AirVent, ArrowUpDown, Backpack, BedDouble, CarTaxiFront, MapPin, CigaretteOff, CookingPot, Luggage, Maximize, ShoppingBag, Sun, WashingMachine, Wifi, CircleEllipsis, Compass, FileText, Drama, Footprints, House, Landmark, Plane, PlaneLanding, Ticket, TrainFront, Trophy, Utensils,
  type LucideIcon,
} from 'lucide-react'
import type { Amenity, BookingStatus, ExpenseCategory, PlaceCategory, TodoCategory } from '../data/types'
import type { CalendarEvent } from '../lib/trip'

export const EVENT_ICON: Record<CalendarEvent['icon'], LucideIcon> = {
  flight: Plane,
  stay: BedDouble,
  train: TrainFront,
  match: Trophy,
  tour: Ticket,
  show: Drama,
  arrive: PlaneLanding,
  home: House,
}

export const CATEGORY: Record<PlaceCategory, { label: string; group: string; icon: LucideIcon; color: string; tint: string }> = {
  stay: { label: '숙소', group: '숙소', icon: BedDouble, color: '#C65A2E', tint: '#FBF0E9' },
  sight: { label: '관광', group: '관광', icon: Landmark, color: '#5B4FB5', tint: '#ECEAF8' },
  food: { label: '맛집', group: '맛집', icon: Utensils, color: '#C2457A', tint: '#F9E6EE' },
  run: { label: '러닝', group: '러닝 코스', icon: Footprints, color: '#2F8A5B', tint: '#E3F1E8' },
  event: { label: '경기', group: '경기와 공연', icon: Ticket, color: '#221E19', tint: '#F1EBE1' },
  transit: { label: '교통', group: '역과 공항', icon: TrainFront, color: '#7A7064', tint: '#EFEBE5' },
  daytrip: { label: '근교', group: '근교', icon: Compass, color: '#8A5A2B', tint: '#F3EADF' },
  etc: { label: '기타', group: '기타', icon: MapPin, color: '#7A7064', tint: '#EFEBE5' },
}

export const TODO_CATEGORY: Record<TodoCategory, { icon: LucideIcon; color: string; tint: string; track: string }> = {
  교통: { icon: TrainFront, color: '#22508F', tint: '#EAF0F8', track: '#CCDBEF' },
  티켓: { icon: Ticket, color: '#5B4FB5', tint: '#ECEAF8', track: '#D6D2F2' },
  서류: { icon: FileText, color: '#56702A', tint: '#EDF1E0', track: '#D6E0BC' },
  준비물: { icon: Backpack, color: '#1C6359', tint: '#DDF0ED', track: '#B9E1DA' },
  숙소: { icon: BedDouble, color: '#A9471F', tint: '#FBF0E9', track: '#F6DCCD' },
  기타: { icon: CircleEllipsis, color: '#4E463D', tint: '#F1EBE1', track: '#D8CBB8' },
}

export const EXPENSE_CATEGORY: Record<ExpenseCategory, { icon: LucideIcon; color: string; tint: string }> = {
  항공: { icon: Plane, color: '#22508F', tint: '#EAF0F8' },
  숙소: { icon: BedDouble, color: '#C65A2E', tint: '#FBF0E9' },
  교통: { icon: TrainFront, color: '#2D8C80', tint: '#DDF0ED' },
  식비: { icon: Utensils, color: '#C2457A', tint: '#F9E6EE' },
  입장권: { icon: Ticket, color: '#5B4FB5', tint: '#ECEAF8' },
  쇼핑: { icon: ShoppingBag, color: '#A2700F', tint: '#FBF0D6' },
  기타: { icon: CircleEllipsis, color: '#7A7064', tint: '#F1EBE1' },
}

export const AMENITY: Record<Amenity, { label: string; icon: LucideIcon }> = {
  wifi: { label: '와이파이', icon: Wifi },
  internet: { label: '인터넷 무료', icon: Wifi },
  nosmoking: { label: '금연', icon: CigaretteOff },
  pickup: { label: '픽업 서비스', icon: CarTaxiFront },
  luggage: { label: '짐 보관', icon: Luggage },
  terrace: { label: '테라스', icon: Sun },
  window: { label: '창문', icon: Maximize },
  kitchen: { label: '주방', icon: CookingPot },
  aircon: { label: '에어컨', icon: AirVent },
  elevator: { label: '엘리베이터', icon: ArrowUpDown },
  washer: { label: '세탁기', icon: WashingMachine },
}

export const STATUS: Record<BookingStatus, { label: string; badge: string; tile: string; text: string }> = {
  booked: { label: '예약 완료', badge: 'bg-ok-bg text-ok', tile: 'bg-sunken text-ink-2', text: 'text-muted' },
  todo: { label: '예약 전', badge: 'bg-danger-bg text-danger', tile: 'bg-danger-bg text-danger', text: 'text-danger' },
  tbd: { label: '날짜 미정', badge: 'bg-warn-bg text-warn', tile: 'bg-warn-bg text-warn', text: 'text-warn' },
}

export function cx(...names: (string | false | undefined | null)[]) {
  return names.filter(Boolean).join(' ')
}
