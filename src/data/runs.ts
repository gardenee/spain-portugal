import routes from './runRoutes.json'
import type { CityId, LatLng } from './types'

export type Difficulty = '쉬움' | '보통' | '어려움'

export interface RunViewpoint {
  name: string
  latlng: LatLng
  note?: string
}

export interface RunCourse {
  id: string
  cityId: CityId
  name: string
  summary: string
  loop: boolean
  surface: string
  best: string
  start: { name: string; how: string }
  back?: string
  water?: { side: 'south' | 'north'; name: string }
  viewpoints: RunViewpoint[]
  distanceKm: number
  ascent: number
  difficulty: Difficulty
  path: LatLng[]
  profile: [number, number][]
}

type Meta = Omit<RunCourse, 'distanceKm' | 'ascent' | 'difficulty' | 'path' | 'profile'>

// 경로와 고도는 scripts/build-runs.mjs 로 OpenStreetMap 보행로와 Open-Meteo 고도에서 만들어요.
const meta: Meta[] = [
  {
    id: 'r-bcn-montjuic', cityId: 'bcn', name: '몬주익 언덕 한 바퀴', loop: true,
    summary: '숙소에서 바로 출발해 에스파냐 광장, 국립미술관 계단, 올림픽 경기장, 몬주익 성까지 오르는 언덕 코스',
    surface: '포장도로와 공원길', best: '아침, 해 뜰 무렵 성 전망이 좋아요',
    start: { name: '바르셀로 산츠 호텔', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '국립미술관 계단', latlng: [41.3685, 2.1535], note: '시내와 에스파냐 광장이 한눈에' },
      { name: '몬주익 성', latlng: [41.3635, 2.1665], note: '항구와 바다 전망, 가장 높은 지점' },
      { name: '알칼데 전망대', latlng: [41.3681, 2.1684], note: '도시 전체 파노라마' },
    ],
  },
  {
    id: 'r-bcn-beach', cityId: 'bcn', name: '바르셀로네타 해변과 시우타데야 공원', loop: true,
    summary: '해변 산책로를 따라 포트 올림픽까지 갔다가 시우타데야 공원을 지나 돌아오는 평지 코스',
    surface: '해변 산책로와 공원길', best: '이른 아침, 낮에는 산책하는 사람이 많아요',
    start: { name: '바르셀로네타 해변 입구', how: '숙소에서 지하철 L3 + L4로 약 20분' },
    viewpoints: [
      { name: '바르셀로네타 해변', latlng: [41.378, 2.1925], note: '지중해 일출' },
      { name: '황금 물고기 조형물', latlng: [41.3871, 2.1977], note: '프랭크 게리의 물고기' },
      { name: '시우타데야 폭포', latlng: [41.3892, 2.1867], note: '공원 안 분수와 연못' },
    ],
  },
  {
    id: 'r-bcn-parks', cityId: 'bcn', name: '산츠역 옆 공원 두 곳', loop: true,
    summary: '숙소 바로 앞 에스파냐 인더스트리얼 공원을 지나 호안 미로 공원을 한 바퀴 돌고 오는 짧은 평지 코스. 아침에 가볍게 뛰기 좋아요',
    surface: '공원길과 보도', best: '아침, 출근 시간 전',
    start: { name: '바르셀로 산츠 호텔', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '에스파냐 인더스트리얼 공원', latlng: [41.3765, 2.1405], note: '옛 공장 터의 등대 모양 탑과 연못' },
      { name: '여인과 새', latlng: [41.3771, 2.1477], note: '호안 미로의 22m 조각' },
    ],
  },
  {
    id: 'r-mad-retiro', cityId: 'mad', name: '레티로 공원 한 바퀴', loop: true,
    summary: '숙소에서 알칼라 문까지 뛰어가 레티로 공원 외곽을 돌고 오는 코스. 공원 안은 흙길이라 발이 편해요',
    surface: '포장도로와 흙길', best: '아침, 그늘이 많아 낮에도 괜찮아요',
    start: { name: '쁘띠 팰리스 트리발', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '알칼라 문', latlng: [40.42, -3.6888] },
      { name: '레티로 호수', latlng: [40.418, -3.6835], note: '보트 타는 큰 호수와 기념비' },
      { name: '크리스탈 궁전', latlng: [40.4137, -3.6822], note: '유리 궁전과 작은 연못' },
    ],
  },
  {
    id: 'r-mad-rio', cityId: 'mad', name: '마드리드 리오 강변', loop: true,
    summary: '왕궁 아래 세고비아 다리에서 만사나레스 강을 따라 마타데로까지 내려갔다가 반대편으로 돌아오는 평지 코스',
    surface: '포장된 강변 공원길', best: '아침이나 해 질 무렵',
    start: { name: '세고비아 다리', how: '숙소에서 걸어서 약 20분, 왕궁 옆으로 내려가요' },
    viewpoints: [
      { name: '왕궁 전망', latlng: [40.4142, -3.7213], note: '강 건너에서 보는 왕궁과 알무데나 성당' },
      { name: '아르간수엘라 다리', latlng: [40.393, -3.696], note: '나선형 철교' },
    ],
  },
  {
    id: 'r-mad-oeste', cityId: 'mad', name: '데보드 신전과 서쪽 공원', loop: true,
    summary: '스페인 광장을 지나 데보드 신전, 서쪽 공원 장미 정원까지 갔다가 왕궁 쪽으로 돌아오는 짧은 언덕 코스',
    surface: '포장도로와 공원길', best: '해 질 무렵, 신전 일몰이 유명해요',
    start: { name: '쁘띠 팰리스 트리발', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '데보드 신전', latlng: [40.424, -3.7178], note: '마드리드 대표 일몰 명소' },
      { name: '장미 정원', latlng: [40.4285, -3.7215], note: '5월이 장미 철이에요' },
      { name: '사바티니 정원', latlng: [40.421, -3.714], note: '왕궁 옆 정원' },
    ],
  },
  {
    id: 'r-opo-foz', cityId: 'opo', name: '도루 강변에서 포즈 등대까지', loop: false,
    summary: '히베이라에서 강을 따라 대서양이 만나는 포즈까지 달리는 평지 코스. 끝에 등대 방파제가 있어요',
    surface: '강변 산책로', best: '해 질 무렵, 바다로 지는 해를 보며 끝나요',
    start: { name: '더 게이트', how: '숙소에서 히베이라까지 내리막으로 출발' },
    back: '1번 트램이나 500번 버스로 시내 복귀',
    water: { side: 'south', name: 'Rio Douro' },
    viewpoints: [
      { name: '히베이라', latlng: [41.1405, -8.6133], note: '동 루이스 다리와 알록달록한 집들' },
      { name: '아라비다 다리', latlng: [41.1462, -8.632], note: '다리 아래를 지나요' },
      { name: '펠게이라스 등대', latlng: [41.1495, -8.677], note: '대서양 파도가 치는 방파제 끝' },
    ],
  },
  {
    id: 'r-opo-bridge', cityId: 'opo', name: '동 루이스 다리 위아래 한 바퀴', loop: true,
    summary: '다리 위층으로 강을 건너 모후 정원과 가이아 강변을 돌고 아래층으로 돌아오는 짧은 언덕 코스',
    surface: '포장도로와 돌길', best: '아침, 다리 위층이 붐비기 전',
    start: { name: '더 게이트', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '다리 위층', latlng: [41.1399, -8.6094], note: '강 위 45m, 포르투 최고의 전망' },
      { name: '모후 정원', latlng: [41.1373, -8.6093], note: '히베이라가 한눈에' },
      { name: '가이아 강변', latlng: [41.137, -8.615], note: '포트와인 셀러 거리' },
    ],
  },
  {
    id: 'r-opo-park', cityId: 'opo', name: '시티 파크 한 바퀴', loop: true,
    summary: '포르투에서 가장 큰 공원의 호수와 숲길을 도는 조용한 코스. 바로 옆이 바다예요',
    surface: '공원 흙길과 잔디길', best: '아침, 그늘이 적어서 한낮은 피해요',
    start: { name: '시티 파크 남쪽 입구', how: '숙소 근처에서 500번 버스로 약 30분' },
    viewpoints: [{ name: '공원 호수', latlng: [41.169, -8.673], note: '오리와 백조가 있는 호수' }],
  },
  {
    id: 'r-lis-belem', cityId: 'lis', name: '테주 강변에서 벨렝 탑까지', loop: false,
    summary: '코메르시우 광장에서 강을 따라 4월 25일 다리 아래를 지나 벨렝 탑까지 가는 평지 코스',
    surface: '강변 산책로, 일부 자갈길', best: '아침, 강 위로 해가 떠요',
    start: { name: 'LX 아치 호텔', how: '숙소 앞에서 바로 출발' },
    back: '15E 트램으로 시내 복귀, 가는 길에 에그타르트',
    water: { side: 'south', name: 'Rio Tejo' },
    viewpoints: [
      { name: '코메르시우 광장', latlng: [38.7076, -9.1365] },
      { name: '4월 25일 다리 아래', latlng: [38.7005, -9.1795], note: '빨간 현수교 바로 아래' },
      { name: '발견 기념비', latlng: [38.6936, -9.2058] },
      { name: '벨렝 탑', latlng: [38.6916, -9.216], note: '결승점' },
    ],
  },
  {
    id: 'r-lis-alfama', cityId: 'lis', name: '알파마 전망대 잇기', loop: true,
    summary: '대성당에서 산타 루지아, 그라사, 세뇨라 두 몬트 전망대를 차례로 오르는 짧지만 가파른 언덕 코스',
    surface: '돌길과 계단', best: '해 뜰 무렵, 전망대가 비어 있어요',
    start: { name: 'LX 아치 호텔', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '산타 루지아 전망대', latlng: [38.7118, -9.1302], note: '알파마 지붕과 강' },
      { name: '그라사 전망대', latlng: [38.7162, -9.131] },
      { name: '세뇨라 두 몬트 전망대', latlng: [38.7194, -9.1325], note: '리스본에서 가장 높은 전망대' },
    ],
  },
  {
    id: 'r-lis-liberdade', cityId: 'lis', name: '리베르다드 대로와 에두아르두 7세 공원', loop: true,
    summary: '호시우 광장에서 넓은 가로수 대로를 따라 공원 꼭대기까지 올라갔다 내려오는 완만한 오르막 코스',
    surface: '포장도로와 공원길', best: '아침, 대로 그늘이 좋아요',
    start: { name: 'LX 아치 호텔', how: '숙소 앞에서 바로 출발' },
    viewpoints: [{ name: '공원 꼭대기', latlng: [38.731, -9.1545], note: '대로 끝으로 강까지 이어지는 전망' }],
  },
  {
    id: 'r-agp-paseo', cityId: 'agp', name: '말라게타 해변 산책로', loop: false,
    summary: '항구 산책로에서 말라게타 해변을 지나 바뇨스 델 카르멘까지 갔다 돌아오는 바닷가 평지 코스',
    surface: '해변 산책로', best: '아침, 바다 위로 해가 떠요',
    start: { name: 'AT 빌라피엘', how: '숙소 앞에서 바로 출발' },
    back: '같은 길로 돌아와요 (왕복)',
    water: { side: 'south', name: 'Mar Mediterráneo' },
    viewpoints: [
      { name: '무에예 우노', latlng: [36.7166, -4.4155], note: '항구 산책로' },
      { name: '말라게타 해변', latlng: [36.7189, -4.4078] },
      { name: '바뇨스 델 카르멘', latlng: [36.7197, -4.393], note: '반환점, 오래된 해수욕장' },
    ],
  },
  {
    id: 'r-agp-gibralfaro', cityId: 'agp', name: '히브랄파로 성 오르기', loop: true,
    summary: '메르세드 광장에서 알카사바 옆 오르막을 따라 히브랄파로 성 전망대까지 오르는 짧고 가파른 코스',
    surface: '포장된 오르막과 돌길', best: '아침 일찍, 해가 강해지기 전',
    start: { name: 'AT 빌라피엘', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '메르세드 광장', latlng: [36.723, -4.4175], note: '피카소 생가 앞' },
      { name: '히브랄파로 전망대', latlng: [36.7234, -4.4112], note: '항구와 투우장이 내려다보여요' },
    ],
  },
  {
    id: 'r-agp-port', cityId: 'agp', name: '항구 한 바퀴', loop: true,
    summary: '말라가 공원과 무에예 우노, 등대, 팔메랄 산책로를 잇는 가벼운 평지 코스',
    surface: '항구 산책로', best: '해 질 무렵',
    start: { name: 'AT 빌라피엘', how: '숙소 앞에서 바로 출발' },
    viewpoints: [
      { name: '퐁피두 큐브', latlng: [36.7151, -4.4148], note: '알록달록한 유리 큐브' },
      { name: '라 파롤라 등대', latlng: [36.716, -4.413] },
    ],
  },
]

const data = routes as unknown as Record<string, { distanceKm: number; ascent: number; path: LatLng[]; profile: [number, number][] }>

function difficultyOf(km: number, ascent: number): Difficulty {
  const perKm = ascent / km
  if (perKm >= 18 || ascent >= 140) return '어려움'
  if (perKm >= 8 || km >= 8) return '보통'
  return '쉬움'
}

export const runs: RunCourse[] = meta.map((m) => {
  const r = data[m.id]
  return { ...m, ...r, difficulty: difficultyOf(r.distanceKm, r.ascent) }
})

export const runById = Object.fromEntries(runs.map((r) => [r.id, r])) as Record<string, RunCourse>
