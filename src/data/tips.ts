import {
  CalendarX, Clock3, Coins, CreditCard, Croissant, Droplets, Flag, Footprints, Hand, Languages, Phone, Plug, ShieldAlert, Sun, Sunset, Car, Utensils, Wine, type LucideIcon,
} from 'lucide-react'
import type { City } from './types'

export type Country = City['country']
export type TipTopic = 'meal' | 'closed' | 'food' | 'move' | 'phrase'

export const TOPICS: { id: TipTopic; label: string }[] = [
  { id: 'meal', label: '밥시간' },
  { id: 'closed', label: '휴일' },
  { id: 'food', label: '식당' },
  { id: 'move', label: '다닐 때' },
  { id: 'phrase', label: '말' },
]

export interface Tip {
  id: string
  topic: TipTopic
  country?: Country
  icon: LucideIcon
  tone?: 'warn' | 'danger'
  title: string
  body: string
}

export interface Phrase {
  id: string
  topic: 'food' | 'phrase'
  country: Country
  ko: string
  local: string
  say: string
}

export interface MealBlock {
  label: string
  from: number
  to: number
  shut?: boolean
}

export const MEALS: Record<Country, { blocks: MealBlock[]; note: string }> = {
  스페인: {
    blocks: [
      { label: '아침', from: 8, to: 10 },
      { label: '점심', from: 14, to: 16 },
      { label: '부엌 쉼', from: 16, to: 20, shut: true },
      { label: '저녁', from: 21, to: 23 },
    ],
    note: '점심 14시, 저녁 21시부터가 기본이에요. 16~20시엔 부엌이 쉬는 곳이 많아요.',
  },
  포르투갈: {
    blocks: [
      { label: '아침', from: 8, to: 10 },
      { label: '점심', from: 12.5, to: 14.5 },
      { label: '부엌 쉼', from: 14.5, to: 19, shut: true },
      { label: '저녁', from: 19.5, to: 21.5 },
    ],
    note: '한국과 비슷한 리듬이에요. 대신 저녁 늦게 가면 부엌이 일찍 닫아요.',
  },
}

export const TIPS: Tip[] = [
  { id: 'menu-dia', topic: 'meal', country: '스페인', icon: Utensils, title: '점심 정식, 메뉴 델 디아', body: '평일 점심에 전채, 메인, 디저트, 음료가 15~20유로 안팎이에요. 저녁 단품보다 훨씬 알차요.' },
  { id: 'gap', topic: 'meal', country: '스페인', icon: Wine, title: '애매한 시간엔 바로', body: '저녁 7~8시에 식당은 비어 있거나 안 열었어요. 타파스 바와 시장은 쉬지 않고 열어요.' },
  { id: 'dinner-pt', topic: 'meal', country: '포르투갈', icon: Clock3, title: '저녁은 조금 일찍', body: '21시 반이 넘으면 주문을 안 받는 곳이 많아요. 8시쯤 들어가면 편해요.' },
  { id: 'sunset', topic: 'meal', icon: Sunset, title: '해가 늦게 져요', body: '5월 초 스페인은 21시쯤, 포르투갈은 20시 반쯤 해가 져요. 노을 보고 저녁 먹으러 가면 딱 맞아요.' },

  { id: 'siesta', topic: 'closed', country: '스페인', icon: Sun, title: '시에스타', body: '작은 가게는 14~17시쯤 닫아요. 큰 도시 중심가는 덜하고, 말라가와 소도시는 더 그래요.' },
  { id: 'sunday', topic: 'closed', country: '스페인', icon: CalendarX, title: '일요일엔 상점이 쉬어요', body: '일반 상점과 마트가 많이 닫아요. 관광지 주변 가게와 식당은 열어요.' },
  { id: 'sunday-pt', topic: 'closed', country: '포르투갈', icon: CalendarX, title: '일요일에도 여는 곳이 많아요', body: '쇼핑몰과 관광지 가게는 대부분 열어요. 동네 작은 가게는 쉬기도 해요.' },
  { id: 'monday', topic: 'closed', icon: CalendarX, title: '월요일엔 박물관이 쉬어요', body: '두 나라 모두 월요일 휴관이 많아요. 프라도와 신트라처럼 월요일에 여는 곳을 골라요.' },
  { id: 'holiday', topic: 'closed', icon: Flag, tone: 'danger', title: '우리 일정의 공휴일', body: '5/1 노동절(두 나라 모두), 5/2 마드리드 자치주의 날. 박물관과 상점이 많이 쉬고 교통은 휴일 시간표로 다녀요.' },

  { id: 'couvert', topic: 'food', country: '포르투갈', icon: Croissant, tone: 'warn', title: '빵은 먹으면 돈을 내요', body: '앉으면 나오는 빵, 올리브, 버터(쿠베르)는 1인 2~5유로예요. 안 먹을 거면 치워 달라고 해요.' },
  { id: 'tapas', topic: 'food', country: '스페인', icon: Wine, title: '타파스는 바에 서서', body: '바에 서서 먹는 게 기본이에요. 앉으면 조금 더 받는 곳도 있어요. 그라나다는 술 한 잔마다 타파스가 공짜예요.' },
  { id: 'bill', topic: 'food', icon: Hand, title: '계산은 불러서', body: '먼저 갖다 주지 않아요. 손을 들고 계산서를 달라고 하면 자리에서 계산해요.' },
  { id: 'tip', topic: 'food', icon: Coins, title: '팁은 선택', body: '필수가 아니에요. 좋았으면 잔돈을 남기거나 5~10% 정도면 충분해요.' },
  { id: 'water', topic: 'food', icon: Droplets, title: '물은 돈을 받아요', body: '수돗물은 마셔도 되지만, 식당에서 물을 시키면 보통 생수가 나오고 돈을 받아요.' },

  { id: 'pickpocket', topic: 'move', icon: ShieldAlert, tone: 'danger', title: '소매치기', body: '바르셀로나 람블라스와 지하철, 마드리드 솔 광장, 리스본 28번 트램이 특히 유명해요. 휴대폰은 테이블에 두지 말고 가방은 앞으로 메요.' },
  { id: 'card', topic: 'move', icon: CreditCard, title: '카드는 유로로 결제', body: '"원화로 결제할까요?"가 나오면 유로를 골라야 수수료가 덜 나와요. 작은 바와 노점용으로 현금 50유로쯤 챙겨요.' },
  { id: 'timezone', topic: 'move', icon: Clock3, title: '포르투갈은 1시간 느려요', body: '마드리드에서 포르투, 리스본에서 말라가로 가는 비행기 시간을 볼 때 꼭 확인해요.' },
  { id: 'shoes', topic: 'move', country: '포르투갈', icon: Footprints, title: '돌바닥이 미끄러워요', body: '리스본과 포르투는 언덕과 반들반들한 돌바닥이에요. 밑창이 미끄럽지 않은 운동화가 좋아요.' },
  { id: 'taxi', topic: 'move', icon: Car, title: '택시는 앱으로', body: '우버, 볼트가 잘 돼요. 스페인에선 카비파이도 써요. 공항에서 시내 갈 때 편해요.' },
  { id: 'floor', topic: 'move', icon: Languages, title: '0층이 1층이에요', body: '엘리베이터의 0이나 P가 로비예요.' },
  { id: 'plug', topic: 'move', icon: Plug, title: '어댑터는 필요 없어요', body: '한국과 같은 220~230V, 같은 모양 콘센트예요.' },
  { id: 'emergency', topic: 'move', icon: Phone, tone: 'danger', title: '응급은 112', body: '두 나라 모두 112예요.' },
  { id: 'catalan', topic: 'phrase', country: '스페인', icon: Languages, title: '바르셀로나는 카탈루냐어도 써요', body: '표지판이 카탈루냐어인 곳이 많아요. 고마워요는 "메르시"도 통해요.' },
  { id: 'no-spanish', topic: 'phrase', country: '포르투갈', icon: Languages, title: '스페인어보다 영어로', body: '스페인어로 말하면 싫어하는 사람도 있어요. 모르는 말은 영어가 나아요.' },
]

export const PHRASES: Phrase[] = [
  { id: 'es-solo', topic: 'food', country: '스페인', ko: '에스프레소 한 잔', local: 'Un café solo', say: '운 카페 솔로' },
  { id: 'es-cortado', topic: 'food', country: '스페인', ko: '우유 조금 넣은 커피', local: 'Un cortado', say: '운 코르타도' },
  { id: 'es-leche', topic: 'food', country: '스페인', ko: '카페라테', local: 'Un café con leche', say: '운 카페 콘 레체' },
  { id: 'es-cuenta', topic: 'food', country: '스페인', ko: '계산서 주세요', local: 'La cuenta, por favor', say: '라 쿠엔타, 포르 파보르' },
  { id: 'es-agua', topic: 'food', country: '스페인', ko: '수돗물 주세요', local: 'Agua del grifo, por favor', say: '아구아 델 그리포, 포르 파보르' },
  { id: 'pt-bica', topic: 'food', country: '포르투갈', ko: '에스프레소 한 잔', local: 'Uma bica', say: '우마 비카 (포르투에선 심발리누)' },
  { id: 'pt-galao', topic: 'food', country: '포르투갈', ko: '유리잔 카페라테', local: 'Um galão', say: '웅 갈랑' },
  { id: 'pt-conta', topic: 'food', country: '포르투갈', ko: '계산서 주세요', local: 'A conta, por favor', say: '아 콘타, 포르 파보르' },
  { id: 'pt-couvert', topic: 'food', country: '포르투갈', ko: '빵은 괜찮아요', local: 'Não queremos o couvert, obrigado', say: '나웅 케레무스 우 쿠베르, 오브리가두' },

  { id: 'es-hola', topic: 'phrase', country: '스페인', ko: '안녕하세요', local: 'Hola, buenos días', say: '올라, 부에노스 디아스' },
  { id: 'es-gracias', topic: 'phrase', country: '스페인', ko: '고마워요', local: 'Gracias', say: '그라시아스' },
  { id: 'es-perdon', topic: 'phrase', country: '스페인', ko: '실례해요, 미안해요', local: 'Perdón', say: '페르돈' },
  { id: 'es-cuanto', topic: 'phrase', country: '스페인', ko: '얼마예요?', local: '¿Cuánto cuesta?', say: '쿠안토 쿠에스타' },
  { id: 'es-bano', topic: 'phrase', country: '스페인', ko: '화장실 어디예요?', local: '¿Dónde está el baño?', say: '돈데 에스타 엘 바뇨' },
  { id: 'es-luna', topic: 'phrase', country: '스페인', ko: '우리 신혼여행 왔어요', local: 'Estamos de luna de miel', say: '에스타모스 데 루나 데 미엘' },
  { id: 'pt-ola', topic: 'phrase', country: '포르투갈', ko: '안녕하세요', local: 'Olá, bom dia', say: '올라, 봉 디아' },
  { id: 'pt-obrigado', topic: 'phrase', country: '포르투갈', ko: '고마워요', local: 'Obrigado / Obrigada', say: '오브리가두(남) / 오브리가다(여)' },
  { id: 'pt-desculpe', topic: 'phrase', country: '포르투갈', ko: '실례해요, 미안해요', local: 'Desculpe', say: '드슈쿨프' },
  { id: 'pt-quanto', topic: 'phrase', country: '포르투갈', ko: '얼마예요?', local: 'Quanto custa?', say: '콴투 쿠슈타' },
  { id: 'pt-casa', topic: 'phrase', country: '포르투갈', ko: '화장실 어디예요?', local: 'Onde é a casa de banho?', say: '온드 에 아 카자 드 바뉴' },
  { id: 'pt-lua', topic: 'phrase', country: '포르투갈', ko: '우리 신혼여행 왔어요', local: 'Estamos em lua de mel', say: '이슈타무스 앙 루아 드 메우' },
]

export const SPEECH_LANG: Record<Country, string> = { 스페인: 'es-ES', 포르투갈: 'pt-PT' }
export const TIME_ZONE: Record<Country, string> = { 스페인: 'Europe/Madrid', 포르투갈: 'Europe/Lisbon' }
