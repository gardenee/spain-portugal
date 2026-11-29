import { useState } from 'react'
import { bookings as baseBookings } from '../data/bookings'
import type { Amenity, BookingStatus, StayInfo } from '../data/types'
import { AMENITY } from './meta'
import { getBookingEdit, saveBookingEdit, type BookingView, type TrainEdit } from '../lib/bookings'
import { hideItem, unhideItem } from '../lib/hidden'
import { showToast } from '../lib/toast'
import { Field, inputClass, Segmented, Sheet } from './Sheet'
import { Button, Chip } from './ui'

const OPERATORS = ['Renfe AVE', 'iryo', 'OUIGO', 'CP']

const STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: 'todo', label: '예약 전' },
  { value: 'tbd', label: '날짜 미정' },
  { value: 'booked', label: '예약 완료' },
]

export function BookingEditSheet({ booking: b, onClose }: { booking: BookingView; onClose: () => void }) {
  const saved = getBookingEdit(b.id)
  const [status, setStatus] = useState<BookingStatus>(b.status)
  const [date, setDate] = useState(b.start.slice(0, 10))
  const [time, setTime] = useState(b.start.length > 10 ? b.start.slice(11, 16) : '')
  const [ref, setRef] = useState(b.ref ?? '')
  const [memo, setMemo] = useState(b.memo ?? '')
  const [flightCode, setFlightCode] = useState(b.flight?.code ?? '')
  const [stay, setStay] = useState<StayInfo>(b.stay ?? {})
  const setStayField = (k: keyof Omit<StayInfo, 'amenities'>) => (e: React.ChangeEvent<HTMLInputElement>) => setStay({ ...stay, [k]: e.target.value })
  const toggleAmenity = (a: Amenity) => {
    const list = stay.amenities ?? []
    setStay({ ...stay, amenities: list.includes(a) ? list.filter((x) => x !== a) : [...list, a] })
  }
  const isStay = b.kind === 'stay'
  const isTrain = !!b.train
  const [train, setTrain] = useState<TrainEdit>({
    operator: b.train?.operator ?? '', number: b.train?.number ?? '', arrive: b.train?.arrive ?? '',
    carriage: b.train?.carriage ?? '', seats: b.train?.seats ?? '', class: b.train?.class ?? '',
  })
  const setTrainField = (k: keyof TrainEdit) => (e: React.ChangeEvent<HTMLInputElement>) => setTrain({ ...train, [k]: e.target.value })
  const openFlight = !!b.flight && !baseBookings.find((x) => x.id === b.id)?.end
  const [arrive, setArrive] = useState(b.end?.slice(11, 16) ?? '')
  const [seat, setSeat] = useState(b.flight?.seat ?? '')

  const save = () => {
    saveBookingEdit(b.id, {
      ...saved,
      status,
      date: date !== b.start.slice(0, 10) || saved.date ? date : undefined,
      time: time !== (b.start.length > 10 ? b.start.slice(11, 16) : '') || saved.time !== undefined ? time : undefined,
      ref: ref.trim(),
      memo: memo.trim(),
      flightCode: flightCode.trim().toUpperCase(),
      stay: isStay ? stay : undefined,
      train: isTrain ? train : undefined,
      flightArrive: openFlight ? arrive : undefined,
      flightSeat: openFlight ? seat.trim() : undefined,
    })
    onClose()
  }

  const remove = () => {
    hideItem('booking', b.id)
    onClose()
    showToast(`${b.title} 예약을 삭제했어요`, { label: '되돌리기', run: () => unhideItem('booking', b.id) })
  }

  return (
    <Sheet
      title={b.title}
      onClose={onClose}
      onDelete={remove}
      footer={
        <>
          <Button variant="soft" onClick={onClose}>취소</Button>
          <Button variant="dark" onClick={save}>저장</Button>
        </>
      }
    >
      <Segmented value={status} options={STATUS_OPTIONS} onChange={setStatus} />
      {b.flight && (
        <Field label="편명">
          <input value={flightCode} onChange={(e) => setFlightCode(e.target.value)} placeholder="KE0913" className={`${inputClass} uppercase`} />
        </Field>
      )}
      {!isStay && (
        <div className="grid grid-cols-2 gap-2">
          <Field label="날짜"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></Field>
          <Field label={isTrain || openFlight ? '출발 시각' : '시간'}><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} /></Field>
        </div>
      )}
      {openFlight && (
        <div className="grid grid-cols-2 gap-2">
          <Field label="도착 시각"><input type="time" value={arrive} onChange={(e) => setArrive(e.target.value)} className={inputClass} /></Field>
          <Field label="좌석"><input value={seat} onChange={(e) => setSeat(e.target.value)} placeholder="12A, 12B" className={inputClass} /></Field>
        </div>
      )}
      {isTrain && (
        <>
          <div>
            <div className="mb-1.5 px-1 text-xs font-medium text-muted">운영사</div>
            <div className="flex flex-wrap gap-1.5">
              {OPERATORS.map((o) => (
                <Chip key={o} active={train.operator === o} onClick={() => setTrain({ ...train, operator: train.operator === o ? '' : o })} className="h-8 px-3 text-[12.5px]">{o}</Chip>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="도착 시각"><input type="time" value={train.arrive} onChange={setTrainField('arrive')} className={inputClass} /></Field>
            <Field label="열차 번호"><input value={train.number} onChange={setTrainField('number')} placeholder="03063" className={inputClass} /></Field>
            <Field label="호차"><input value={train.carriage} onChange={setTrainField('carriage')} placeholder="5" className={inputClass} /></Field>
            <Field label="좌석"><input value={train.seats} onChange={setTrainField('seats')} placeholder="7A, 7B" className={inputClass} /></Field>
          </div>
          <Field label="등급"><input value={train.class} onChange={setTrainField('class')} placeholder="2등석, Estándar" className={inputClass} /></Field>
        </>
      )}
      {isStay && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Field label="객실"><input value={stay.room ?? ''} onChange={setStayField('room')} placeholder="스탠다드 더블룸" className={inputClass} /></Field>
            <Field label="침대"><input value={stay.beds ?? ''} onChange={setStayField('beds')} placeholder="더블 1개" className={inputClass} /></Field>
            <Field label="크기와 인원"><input value={stay.size ?? ''} onChange={setStayField('size')} placeholder="20m², 성인 2명" className={inputClass} /></Field>
            <Field label="조식"><input value={stay.breakfast ?? ''} onChange={setStayField('breakfast')} placeholder="포함 안 됨" className={inputClass} /></Field>
          </div>
          <Field label="환불 규정"><input value={stay.refund ?? ''} onChange={setStayField('refund')} placeholder="체크인 3일 전까지 무료 취소" className={inputClass} /></Field>
          <div>
            <div className="mb-1.5 px-1 text-xs font-medium text-muted">편의시설</div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(AMENITY) as Amenity[]).map((a) => {
                const on = stay.amenities?.includes(a)
                const Icon = AMENITY[a].icon
                return (
                  <button key={a} type="button" onClick={() => toggleAmenity(a)}
                    className={`inline-flex h-[30px] items-center gap-1 rounded-full px-3 text-xs font-semibold ${on ? 'bg-ink text-white' : 'bg-surface text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)]'}`}>
                    <Icon className="size-3.5" />{AMENITY[a].label}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
      <Field label="예약번호">
        <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="확인 메일의 예약번호" className={inputClass} />
      </Field>
      <Field label="메모">
        <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={4} placeholder="좌석, 집합 장소, 챙길 것 같은 내용" className={`${inputClass} resize-none font-normal leading-relaxed`} />
      </Field>
    </Sheet>
  )
}
