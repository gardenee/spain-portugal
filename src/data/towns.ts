import type { LatLng, Place } from './types'
import extras from './townExtras.json'

export type StepMode = 'train' | 'bus' | 'cable' | 'walk' | 'metro'

export interface Town {
  id: string
  nameLocal: string
  intro: string
  duration: string
  center: LatLng
  zoom: number
  steps: { mode: StepMode; title: string; sub?: string }[]
  tips?: string[]
}

// 근교 초안. 이동 시간은 대략이고, 출발 전 시간표를 다시 확인해요.
export const towns: Town[] = [
  {
    id: 'bcn-montserrat', nameLocal: 'Montserrat', intro: '톱니 모양 바위산 위의 수도원, 반나절이면 충분해요', duration: '약 1시간 30분',
    center: [41.5965, 1.828], zoom: 14,
    steps: [
      { mode: 'train', title: '에스파냐역에서 R5 기차', sub: 'Monistrol de Montserrat 방면, 약 1시간' },
      { mode: 'cable', title: '산악열차나 케이블카로 수도원까지', sub: '기차표와 묶은 트랜스몬세라트 표가 편해요' },
    ],
  },
  {
    id: 'bcn-sitges', nameLocal: 'Sitges', intro: '하얀 성당과 해변이 있는 바닷가 마을', duration: '약 40분',
    center: [41.2353, 1.811], zoom: 15,
    steps: [{ mode: 'train', title: '산츠역에서 R2S 기차', sub: 'Sant Vicenç de Calders 방면, 약 40분' }],
  },
  {
    id: 'bcn-girona', nameLocal: 'Girona', intro: '강가의 알록달록한 집들과 성벽 길이 있는 중세 도시', duration: '약 1시간',
    center: [41.9857, 2.8258], zoom: 15,
    steps: [
      { mode: 'train', title: '산츠역에서 AVE', sub: '약 40분' },
      { mode: 'walk', title: '역에서 구시가지까지 걷기', sub: '약 15분' },
    ],
  },
  {
    id: 'mad-toledo', nameLocal: 'Toledo', intro: '강으로 둘러싸인 언덕 위 옛 수도', duration: '약 1시간',
    center: [39.857, -4.026], zoom: 15,
    steps: [
      { mode: 'train', title: '아토차역에서 AVANT', sub: '약 33분' },
      { mode: 'bus', title: '역 앞에서 5번이나 61번 버스', sub: '구시가지 소코도베르 광장까지 약 10분' },
    ],
  },
  {
    id: 'mad-segovia', nameLocal: 'Segovia', intro: '로마 수도교와 동화 같은 성', duration: '약 50분',
    center: [40.9505, -4.124], zoom: 15,
    steps: [
      { mode: 'train', title: '차마르틴역에서 AVANT', sub: '세고비아 기오마르역까지 약 30분' },
      { mode: 'bus', title: '11번이나 12번 버스로 수도교까지', sub: '약 15분' },
    ],
  },
  {
    id: 'opo-guimaraes', nameLocal: 'Guimarães', intro: '포르투갈이 시작된 곳, 작은 성과 광장', duration: '약 1시간 10분',
    center: [41.4455, -8.2925], zoom: 15,
    steps: [{ mode: 'train', title: '상벤투역에서 기마랑이스행 기차', sub: '약 1시간 10분' }],
  },
  {
    id: 'opo-braga', nameLocal: 'Braga', intro: '오래된 성당 도시와 언덕 위 계단 성당', duration: '약 1시간 20분',
    center: [41.552, -8.405], zoom: 13,
    steps: [
      { mode: 'train', title: '상벤투역에서 브라가행 기차', sub: '약 1시간' },
      { mode: 'bus', title: '2번 버스로 봉 제수스까지', sub: '약 20분, 위에서는 물로 움직이는 푸니쿨라' },
    ],
  },
  {
    id: 'opo-douro', nameLocal: 'Douro Valley', intro: '강을 따라 계단식 포도밭이 펼쳐지는 와인 산지', duration: '약 2시간 30분',
    center: [41.196, -7.546], zoom: 14,
    steps: [{ mode: 'train', title: '상벤투역에서 도루선 기차', sub: '피냥역까지 약 2시간 30분, 강을 보며 가요' }],
  },
  {
    id: 'opo-aveiro', nameLocal: 'Aveiro', intro: '운하와 몰리세이루 배, 줄무늬 집 마을', duration: '약 1시간',
    center: [40.636, -8.68], zoom: 13,
    steps: [{ mode: 'train', title: '캄파냐역에서 아베이루행 기차', sub: '약 1시간, 리스본 가는 날 들러도 돼요' }],
  },
  {
    id: 'lis-sintra', nameLocal: 'Sintra', intro: '숲속 언덕의 알록달록한 궁전들', duration: '약 1시간',
    center: [38.7925, -9.391], zoom: 14,
    steps: [
      { mode: 'train', title: '호시우역에서 신트라행 기차', sub: '약 40분' },
      { mode: 'bus', title: '434번 버스로 페나 성까지', sub: '약 15분, 한 방향 순환' },
    ],
  },
  {
    id: 'lis-cascais', nameLocal: 'Cascais', intro: '리스본 사람들이 쉬러 가는 바닷가 마을', duration: '약 40분',
    center: [38.695, -9.424], zoom: 15,
    steps: [{ mode: 'train', title: '카이스 두 소드레역에서 카스카이스행 기차', sub: '약 40분, 바다를 보며 가요' }],
  },
  {
    id: 'lis-roca', nameLocal: 'Cabo da Roca', intro: '유라시아 대륙 서쪽 끝의 절벽 등대', duration: '약 1시간 30분',
    center: [38.784, -9.497], zoom: 14,
    steps: [
      { mode: 'train', title: '신트라나 카스카이스까지 기차', sub: '약 40분' },
      { mode: 'bus', title: '1624번 버스', sub: '약 40분, 신트라와 카스카이스 사이를 오가요' },
    ],
  },
  {
    id: 'agp-ronda', nameLocal: 'Ronda', intro: '깊은 협곡 위에 걸린 누에보 다리', duration: '약 1시간 45분',
    center: [36.7415, -5.1655], zoom: 15,
    steps: [{ mode: 'bus', title: '말라가 버스터미널에서 론다행 버스', sub: '약 1시간 45분' }],
  },
  {
    id: 'agp-nerja', nameLocal: 'Nerja', intro: '바다 위로 튀어나온 유럽의 발코니', duration: '약 1시간',
    center: [36.75, -3.865], zoom: 14,
    steps: [{ mode: 'bus', title: '말라가 버스터미널에서 네르하행 버스', sub: '약 1시간' }],
  },
  {
    id: 'agp-frigiliana', nameLocal: 'Frigiliana', intro: '언덕을 따라 하얀 집이 이어진 마을', duration: '약 1시간 20분',
    center: [36.791, -3.8955], zoom: 16,
    steps: [
      { mode: 'bus', title: '말라가에서 네르하까지 버스', sub: '약 1시간' },
      { mode: 'bus', title: '네르하에서 프리힐리아나 버스', sub: '약 15분' },
    ],
  },
  {
    id: 'agp-caminito', nameLocal: 'Caminito del Rey', intro: '과달오르세 협곡 절벽을 따라 걷는 7.7km 산책로', duration: '약 1시간 15분',
    center: [36.92, -4.775], zoom: 13,
    steps: [
      { mode: 'train', title: '마리아 삼브라노역에서 엘 초로행 기차', sub: '약 45분, 아침 편을 타요' },
      { mode: 'bus', title: '엘 초로에서 북쪽 입구까지 셔틀버스', sub: '약 15분, 걸어서 남쪽 엘 초로로 돌아와요' },
    ],
  },
  {
    id: 'agp-granada', nameLocal: 'Granada', intro: '알함브라 궁전과 알바이신 언덕', duration: '약 1시간 30분',
    center: [37.178, -3.594], zoom: 14,
    steps: [
      { mode: 'train', title: '마리아 삼브라노역에서 AVANT', sub: '약 1시간 10분' },
      { mode: 'bus', title: 'C30번이나 C32번 버스로 알함브라까지', sub: '약 15분' },
    ],
  },
]

const s = (id: string, townId: string, cityId: Place['cityId'], category: Place['category'], name: string, nameLocal: string, latlng: LatLng, note?: string): Place =>
  ({ id, townId, cityId, category, name, nameLocal, latlng, note })

export const townPlaces: Place[] = [
  s('t-montserrat-abbey', 'bcn-montserrat', 'bcn', 'sight', '몬세라트 수도원', 'Monestir de Montserrat', [41.5934, 1.8378], '검은 성모상'),
  s('t-montserrat-jeroni', 'bcn-montserrat', 'bcn', 'sight', '산트 제로니 정상', 'Sant Jeroni', [41.6067, 1.8114], '푸니쿨라 타고 올라가서 걷기'),
  s('t-montserrat-funi', 'bcn-montserrat', 'bcn', 'transit', '산트 조안 푸니쿨라', 'Funicular de Sant Joan', [41.5937, 1.8366]),
  s('t-sitges-church', 'bcn-sitges', 'bcn', 'sight', '산트 바르톨로메우 성당', 'Església de Sant Bartomeu i Santa Tecla', [41.2347, 1.8126], '바다 앞 하얀 성당'),
  s('t-sitges-beach', 'bcn-sitges', 'bcn', 'sight', '리베라 해변', 'Platja de la Ribera', [41.2358, 1.8083]),
  s('t-sitges-cauferrat', 'bcn-sitges', 'bcn', 'sight', '카우 페랏 미술관', 'Museu del Cau Ferrat', [41.2349, 1.813]),
  s('t-girona-onyar', 'bcn-girona', 'bcn', 'sight', '오냐르 강가 집들', "Cases de l'Onyar", [41.9839, 2.824], '에펠 다리에서 보기'),
  s('t-girona-cathedral', 'bcn-girona', 'bcn', 'sight', '지로나 대성당', 'Catedral de Girona', [41.9876, 2.8262]),
  s('t-girona-wall', 'bcn-girona', 'bcn', 'sight', '성벽 산책로', 'Passeig de la Muralla', [41.9848, 2.8287]),
  s('t-girona-banys', 'bcn-girona', 'bcn', 'sight', '아랍 목욕탕', 'Banys Àrabs', [41.9877, 2.827]),
  s('t-toledo-cathedral', 'mad-toledo', 'mad', 'sight', '톨레도 대성당', 'Catedral Primada', [39.857, -4.0237]),
  s('t-toledo-alcazar', 'mad-toledo', 'mad', 'sight', '알카사르', 'Alcázar de Toledo', [39.8579, -4.0208]),
  s('t-toledo-mirador', 'mad-toledo', 'mad', 'sight', '계곡 전망대', 'Mirador del Valle', [39.8509, -4.0219], '도시 전체가 보이는 곳'),
  s('t-toledo-bridge', 'mad-toledo', 'mad', 'sight', '산 마르틴 다리', 'Puente de San Martín', [39.859, -4.0335]),
  s('t-segovia-aqueduct', 'mad-segovia', 'mad', 'sight', '로마 수도교', 'Acueducto de Segovia', [40.948, -4.1178]),
  s('t-segovia-cathedral', 'mad-segovia', 'mad', 'sight', '세고비아 대성당', 'Catedral de Segovia', [40.9504, -4.1249]),
  s('t-segovia-alcazar', 'mad-segovia', 'mad', 'sight', '알카사르', 'Alcázar de Segovia', [40.9525, -4.1324], '백설공주 성의 모델로 알려진 곳'),
  s('t-guimaraes-castle', 'opo-guimaraes', 'opo', 'sight', '기마랑이스 성', 'Castelo de Guimarães', [41.4483, -8.2903]),
  s('t-guimaraes-paco', 'opo-guimaraes', 'opo', 'sight', '브라간사 공작 궁전', 'Paço dos Duques de Bragança', [41.4463, -8.2914]),
  s('t-guimaraes-oliveira', 'opo-guimaraes', 'opo', 'sight', '올리베이라 광장', 'Largo da Oliveira', [41.4431, -8.2946]),
  s('t-braga-se', 'opo-braga', 'opo', 'sight', '브라가 대성당', 'Sé de Braga', [41.5502, -8.427]),
  s('t-braga-bomjesus', 'opo-braga', 'opo', 'sight', '봉 제수스 두 몬트', 'Bom Jesus do Monte', [41.5547, -8.3772], '지그재그 계단 성당'),
  s('t-braga-garden', 'opo-braga', 'opo', 'sight', '산타 바르바라 정원', 'Jardim de Santa Bárbara', [41.5513, -8.4262]),
  s('t-douro-station', 'opo-douro', 'opo', 'sight', '피냥역 아줄레주', 'Estação do Pinhão', [41.191, -7.5459]),
  s('t-douro-bomfim', 'opo-douro', 'opo', 'sight', '킨타 두 봉핑 와이너리', 'Quinta do Bomfim', [41.1935, -7.542], '시음 예약'),
  s('t-douro-loivos', 'opo-douro', 'opo', 'sight', '카잘 드 로이부스 전망대', 'Miradouro de Casal de Loivos', [41.2051, -7.5495]),
  s('t-aveiro-canal', 'opo-aveiro', 'opo', 'sight', '중앙 운하', 'Canal Central', [40.6413, -8.6537], '몰리세이루 배 타기'),
  s('t-aveiro-station', 'opo-aveiro', 'opo', 'sight', '옛 아베이루역', 'Antiga Estação de Aveiro', [40.6439, -8.6403], '아줄레주 역사'),
  s('t-aveiro-costanova', 'opo-aveiro', 'opo', 'sight', '코스타 노바 줄무늬 집', 'Costa Nova', [40.6116, -8.7517], '버스로 20분'),
  s('t-sintra-pena', 'lis-sintra', 'lis', 'sight', '페나 성', 'Palácio da Pena', [38.7876, -9.3906], '시간 지정 입장'),
  s('t-sintra-regaleira', 'lis-sintra', 'lis', 'sight', '헤갈레이라 별장', 'Quinta da Regaleira', [38.7963, -9.3961], '나선형 우물'),
  s('t-sintra-mouros', 'lis-sintra', 'lis', 'sight', '무어인의 성', 'Castelo dos Mouros', [38.7926, -9.3893]),
  s('t-sintra-palacio', 'lis-sintra', 'lis', 'sight', '신트라 왕궁', 'Palácio Nacional de Sintra', [38.7976, -9.3906]),
  s('t-cascais-boca', 'lis-cascais', 'lis', 'sight', '지옥의 입', 'Boca do Inferno', [38.6913, -9.4313], '파도가 부딪치는 절벽'),
  s('t-cascais-rainha', 'lis-cascais', 'lis', 'sight', '하이냐 해변', 'Praia da Rainha', [38.6986, -9.4205]),
  s('t-cascais-cidadela', 'lis-cascais', 'lis', 'sight', '시다델라', 'Cidadela de Cascais', [38.693, -9.421]),
  s('t-roca-lighthouse', 'lis-roca', 'lis', 'sight', '호카 곶 등대', 'Farol do Cabo da Roca', [38.7808, -9.4987]),
  s('t-roca-ursa', 'lis-roca', 'lis', 'sight', '우르사 해변', 'Praia da Ursa', [38.7896, -9.4929], '절벽길로 내려가는 해변'),
  s('t-ronda-bridge', 'agp-ronda', 'agp', 'sight', '누에보 다리', 'Puente Nuevo', [36.741, -5.1658]),
  s('t-ronda-bullring', 'agp-ronda', 'agp', 'sight', '론다 투우장', 'Plaza de Toros de Ronda', [36.7427, -5.1667], '스페인에서 오래된 투우장'),
  s('t-ronda-cuenca', 'agp-ronda', 'agp', 'sight', '쿠엥카 정원', 'Jardines de Cuenca', [36.7429, -5.1645], '다리가 잘 보이는 곳'),
  s('t-nerja-balcon', 'agp-nerja', 'agp', 'sight', '유럽의 발코니', 'Balcón de Europa', [36.7444, -3.8759]),
  s('t-nerja-burriana', 'agp-nerja', 'agp', 'sight', '부리아나 해변', 'Playa Burriana', [36.746, -3.864]),
  s('t-nerja-cave', 'agp-nerja', 'agp', 'sight', '네르하 동굴', 'Cueva de Nerja', [36.7618, -3.8455]),
  s('t-frigiliana-barrio', 'agp-frigiliana', 'agp', 'sight', '무데하르 옛 동네', 'Barrio Morisco-Mudéjar', [36.7915, -3.8946]),
  s('t-frigiliana-mirador', 'agp-frigiliana', 'agp', 'sight', '마을 전망대', 'Mirador de Frigiliana', [36.7905, -3.8965]),
  s('t-caminito-walk', 'agp-caminito', 'agp', 'sight', '카미니토 델 레이 산책로', 'Caminito del Rey', [36.9309, -4.7862], '시간 지정 입장, 헬멧 쓰고 걸어요'),
  s('t-caminito-chorro', 'agp-caminito', 'agp', 'transit', '엘 초로역', 'Estación de El Chorro', [36.9089, -4.76]),
  s('t-granada-alhambra', 'agp-granada', 'agp', 'sight', '알함브라', 'Alhambra', [37.1761, -3.5881], '나스르 궁전은 입장 시간 지정'),
  s('t-granada-nicolas', 'agp-granada', 'agp', 'sight', '산 니콜라스 전망대', 'Mirador de San Nicolás', [37.1811, -3.5926], '알함브라 일몰'),
  s('t-granada-cathedral', 'agp-granada', 'agp', 'sight', '그라나다 대성당', 'Catedral de Granada', [37.1764, -3.5995]),
]

interface TownExtra {
  tips?: string[]
  details?: Record<string, Partial<Place>>
  places?: Place[]
}

for (const [townId, extra] of Object.entries(extras as unknown as Record<string, TownExtra>)) {
  const town = towns.find((t) => t.id === townId)
  if (town && extra.tips) town.tips = extra.tips
  for (const p of townPlaces) if (p.townId === townId && extra.details?.[p.id]) Object.assign(p, extra.details[p.id], { note: extra.details[p.id].note || p.note })
  for (const p of extra.places ?? []) townPlaces.push({ ...p, townId, cityId: townId.slice(0, 3) as Place['cityId'] })
}

export const townById = Object.fromEntries(towns.map((t) => [t.id, t])) as Record<string, Town>
