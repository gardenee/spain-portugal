import type { Booking } from './types'

const PASSENGERS = ((import.meta.env?.VITE_PASSENGERS as string | undefined) ?? '').split(',').map((s) => s.trim()).filter(Boolean)

export const bookings: Booking[] = [
  {
    id: 'flight-out', kind: 'flight', status: 'booked',
    title: '인천에서 바르셀로나', short: '도착',
    start: '2027-04-26T11:50', end: '2027-04-26T19:10',
    cityId: 'bcn', toPlaceId: 'bcn-airport',
    flight: { code: 'OZ0511', codeNote: 'KE로 변경', from: 'ICN', to: 'BCN', fromName: '인천', toName: '바르셀로나', seat: '일반석 2석', passengers: PASSENGERS },
    note: '공항 T1에서 산츠역까지 Rodalies R2N으로 약 20분, 택시로 약 25분이에요.',
  },
  {
    id: 'stay-bcn', kind: 'stay', status: 'booked',
    title: '바르셀로 산츠 호텔', short: '산츠 호텔', subtitle: '산츠역 바로 위, 객실 1개',
    start: '2027-04-26T15:00', end: '2027-05-01T12:00',
    cityId: 'bcn', placeId: 'bcn-stay', phone: '+34-93-5035300',
    checkIn: '15:00부터', checkOut: '12:00까지',
    stay: { room: '객실 1개', breakfast: '포함 안 됨' },
  },
  {
    id: 'tour-gaudi', kind: 'tour', status: 'todo',
    title: '가우디 투어', short: '가우디 투어', subtitle: '사그라다 파밀리아 포함 여부 확인',
    start: '2027-04-28', dateNote: '바르셀로나에 있는 동안', cityId: 'bcn', placeId: 'bcn-sagrada',
    note: '날짜는 투어 신청하면서 정해요.',
  },
  {
    id: 'train-bcn-mad', kind: 'train', status: 'todo',
    title: '바르셀로나에서 마드리드', short: '마드리드로', subtitle: '약 2시간 30분, 아토차역 도착',
    start: '2027-05-01', cityId: 'mad', fromPlaceId: 'bcn-sants', toPlaceId: 'mad-atocha',
    train: { fromCity: 'bcn', toCity: 'mad', fromStation: '산츠역', toStation: '아토차역', duration: '약 2시간 30분', passengers: PASSENGERS },
    note: 'AVE, iryo, OUIGO 중에서 골라요. 오전 기차로 사면 경기가 5월 1일이든 2일이든 상관없어요.',
  },
  {
    id: 'stay-mad', kind: 'stay', status: 'booked',
    title: '쁘띠 팰리스 트리발', short: '트리발', subtitle: '스탠다드 더블룸, 환불 불가',
    start: '2027-05-01T14:00', end: '2027-05-04T12:00',
    cityId: 'mad', placeId: 'mad-stay',
    checkIn: '14:00부터', checkOut: '12:00까지',
    stay: { room: '스탠다드 더블룸', beds: '싱글 2개 또는 킹 1개', size: '18m², 성인 2명', breakfast: '포함 안 됨', refund: '환불 불가', amenities: ['internet', 'nosmoking'] },
  },
  {
    id: 'match-atleti', kind: 'match', status: 'tbd',
    title: '아틀레티코 대 알라베스', short: '축구 경기', subtitle: '라리가 34라운드, 이강인 출전',
    start: '2027-05-02', dateNote: '5월 1일이나 2일, 4월 중순 확정', cityId: 'mad', placeId: 'mad-metropolitano',
    note: '라리가 일정표에는 5월 2일 일요일로, 구단 사이트에는 아직 미정으로 나와 있어요. 날짜와 시간은 보통 경기 15~20일 전에 발표돼요.',
    links: [
      { label: '아틀레티코 일정', url: 'https://www.atleticodemadrid.com/calendario-completo-primer-equipo/' },
      { label: '라리가 경기 정보', url: 'https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-atletico-de-madrid-deportivo-alaves-34' },
    ],
  },
  {
    id: 'show-bullfight', kind: 'show', status: 'tbd',
    title: '라스 벤타스 투우', short: '투우', subtitle: '5월 2일 공휴일에 열리는지 확인',
    start: '2027-05-02', dateNote: '열리는지 아직 몰라요', cityId: 'mad', placeId: 'mad-ventas',
    note: '축구 경기와 겹치면 시간을 봐야 해요. 산 이시드로 축제는 5월 중순부터라 일정상 어려워요.',
    links: [{ label: '라스 벤타스', url: 'https://www.las-ventas.com/' }],
  },
  {
    id: 'flight-mad-opo', kind: 'flight', status: 'todo',
    title: '마드리드에서 포르투', short: '포르투로', subtitle: '약 1시간 15분',
    start: '2027-05-04', cityId: 'opo', fromPlaceId: 'mad-airport', toPlaceId: 'opo-airport',
    flight: { code: '', from: 'MAD', to: 'OPO', fromName: '마드리드', toName: '포르투', seat: '', passengers: PASSENGERS },
    note: 'Iberia, TAP, Ryanair가 다녀요. 포르투갈은 스페인보다 1시간 느려요.',
  },
  {
    id: 'stay-opo', kind: 'stay', status: 'booked',
    title: '더 게이트', short: '더 게이트', subtitle: '테라스 있는 더블룸',
    start: '2027-05-04T15:00', end: '2027-05-08T12:00',
    cityId: 'opo', placeId: 'opo-stay', phone: '+351-224959914',
    checkIn: '15:00부터 24:00까지', checkOut: '12:00까지',
    stay: { room: '더블룸, 테라스', beds: '더블 1개', size: '20m², 성인 2명', breakfast: '포함 안 됨', amenities: ['nosmoking', 'terrace', 'window', 'pickup'] },
    note: '체크인이 밤 12시까지라 늦어지면 미리 메시지를 보내요.',
  },
  {
    id: 'train-opo-lis', kind: 'train', status: 'todo',
    title: '포르투에서 리스본', short: '리스본으로', subtitle: 'CP 알파 펜둘라, 약 3시간',
    start: '2027-05-08', cityId: 'lis', fromPlaceId: 'opo-campanha', toPlaceId: 'lis-apolonia',
    train: { fromCity: 'opo', toCity: 'lis', fromStation: '캄파냐역', toStation: '산타 아폴로니아역', duration: '약 3시간', passengers: PASSENGERS },
  },
  {
    id: 'stay-lis', kind: 'stay', status: 'booked',
    title: 'LX 아치 호텔', short: 'LX 아치', subtitle: '스탠다드 더블 또는 트윈',
    start: '2027-05-08T15:00', end: '2027-05-11T12:00',
    cityId: 'lis', placeId: 'lis-stay', phone: '+351-218386986',
    checkIn: '15:00부터 24:00까지', checkOut: '12:00까지',
    stay: { room: '스탠다드 더블 또는 트윈', beds: '더블 1개 또는 싱글 2개', size: '14m², 성인 2명', breakfast: '포함 안 됨', amenities: ['nosmoking'] },
  },
  {
    id: 'flight-lis-agp', kind: 'flight', status: 'todo',
    title: '리스본에서 말라가', short: '말라가로', subtitle: '약 1시간 20분',
    start: '2027-05-11', cityId: 'agp', fromPlaceId: 'lis-airport', toPlaceId: 'agp-airport',
    flight: { code: '', from: 'LIS', to: 'AGP', fromName: '리스본', toName: '말라가', seat: '', passengers: PASSENGERS },
    note: 'TAP, easyJet, Ryanair가 다녀요.',
  },
  {
    id: 'stay-agp', kind: 'stay', status: 'booked',
    title: 'AT 빌라피엘 아타라사나스', short: '빌라피엘', subtitle: '스튜디오, 퀸베드와 소파베드',
    start: '2027-05-11T15:00', end: '2027-05-14T11:00',
    cityId: 'agp', placeId: 'agp-stay', phone: '+34-634807618',
    checkIn: '15:00부터', checkOut: '11:00까지',
    stay: { room: '스튜디오', beds: '퀸 1개, 소파베드 1개', size: '성인 2명', breakfast: '포함 안 됨', amenities: ['nosmoking'] },
    note: '아파트형이라 셀프 체크인 안내 메일을 확인해요.',
  },
  {
    id: 'train-agp-mad', kind: 'train', status: 'todo',
    title: '말라가에서 마드리드', short: '마드리드로', subtitle: 'AVE 약 2시간 45분, 오전 출발',
    start: '2027-05-14', cityId: 'mad', fromPlaceId: 'agp-zambrano', toPlaceId: 'mad-atocha',
    train: { fromCity: 'agp', toCity: 'mad', fromStation: '마리아 삼브라노역', toStation: '아토차역', duration: '약 2시간 45분', passengers: PASSENGERS },
    note: '아토차역에서 공항까지 Cercanías C1로 약 25분. 20시 출국이라 13시 전에 도착하는 기차로. 2026년 아다무스 사고와 알로라 공사 이후 편수와 걸리는 시간이 바뀌었을 수 있어요.',
  },
  {
    id: 'flight-in', kind: 'flight', status: 'booked',
    title: '마드리드에서 인천', short: '20:00 출국',
    start: '2027-05-14T20:00', end: '2027-05-15T16:00',
    cityId: 'mad', fromPlaceId: 'mad-airport',
    flight: { code: 'OZ9806', codeNote: 'KE 변경 확인', from: 'MAD', to: 'ICN', fromName: '마드리드', toName: '인천', seat: '일반석 2석', passengers: PASSENGERS },
  },
]

export const bookingById = Object.fromEntries(bookings.map((b) => [b.id, b])) as Record<string, Booking>
