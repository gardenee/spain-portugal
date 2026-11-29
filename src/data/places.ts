import guide from './guidePlaces.json'
import details from './placeDetails.json'
import { runs } from './runs'
import { townPlaces } from './towns'
import type { Place } from './types'

// 좌표는 초안(근사치). 정확한 위치는 구글맵 링크(이름+주소 검색)로 확인.
export const places: Place[] = [
  // ───────── 바르셀로나
  { id: 'bcn-stay', cityId: 'bcn', category: 'stay', name: '바르셀로 산츠 호텔', nameLocal: 'Barceló Sants', latlng: [41.3793, 2.1399], address: 'Plaça dels Països Catalans, s/n, 08014 Barcelona', note: '산츠역 바로 위. 공항, 지방 기차 이동 편함' },
  { id: 'bcn-airport', cityId: 'bcn', category: 'transit', name: '바르셀로나 공항 T1', nameLocal: 'Aeropuerto Barcelona-El Prat T1', latlng: [41.2889, 2.0731] },
  { id: 'bcn-sants', cityId: 'bcn', category: 'transit', name: '바르셀로나 산츠역', nameLocal: 'Barcelona Sants', latlng: [41.3790, 2.1403] },
  { id: 'bcn-sagrada', cityId: 'bcn', category: 'sight', name: '사그라다 파밀리아', nameLocal: 'Basílica de la Sagrada Família', latlng: [41.4036, 2.1744], note: '사전 예약 필수, 탑 입장은 별도' },
  { id: 'bcn-guell', cityId: 'bcn', category: 'sight', name: '구엘 공원', nameLocal: 'Park Güell', latlng: [41.4145, 2.1527], note: '시간 지정 입장권' },
  { id: 'bcn-batllo', cityId: 'bcn', category: 'sight', name: '카사 바트요', nameLocal: 'Casa Batlló', latlng: [41.3916, 2.1649] },
  { id: 'bcn-pedrera', cityId: 'bcn', category: 'sight', name: '카사 밀라 (라 페드레라)', nameLocal: 'Casa Milà', latlng: [41.3953, 2.1619] },
  { id: 'bcn-gotic', cityId: 'bcn', category: 'sight', name: '고딕 지구, 대성당', nameLocal: 'Barri Gòtic', latlng: [41.3840, 2.1762] },
  { id: 'bcn-boqueria', cityId: 'bcn', category: 'food', name: '라 보케리아 시장', nameLocal: 'Mercat de la Boqueria', latlng: [41.3818, 2.1716] },
  { id: 'bcn-bunkers', cityId: 'bcn', category: 'sight', name: '벙커 전망대', nameLocal: 'Bunkers del Carmel', latlng: [41.4192, 2.1617], note: '일몰 명소' },
  { id: 'bcn-montjuic', cityId: 'bcn', category: 'sight', name: '몬주익, 매직 분수', nameLocal: 'Font Màgica de Montjuïc', latlng: [41.3713, 2.1517], note: '숙소에서 도보권' },
  { id: 'bcn-catalana', cityId: 'bcn', category: 'food', name: '세르베세리아 카탈라나', nameLocal: 'Cervecería Catalana', latlng: [41.3923, 2.1617], note: '타파스, 웨이팅 있음' },
  { id: 'bcn-xampanyet', cityId: 'bcn', category: 'food', name: '엘 샴파녜트', nameLocal: 'El Xampanyet', latlng: [41.3845, 2.1813], note: '카바 + 타파스' },
  { id: 'bcn-cova', cityId: 'bcn', category: 'food', name: '라 코바 푸마다', nameLocal: 'La Cova Fumada', latlng: [41.3792, 2.1891], note: '봄바(bomba) 원조' },
  { id: 'bcn-aire', cityId: 'bcn', category: 'sight', kind: '스파', name: '에이레 아랍식 스파', nameLocal: 'AIRE Ancient Baths Barcelona', latlng: [41.38702, 2.18347], address: 'Passeig de Picasso 22, 08003 Barcelona', note: '촛불 켠 지하 목욕탕에서 둘이 쉬기 좋아요', reserve: true },
  { id: 'bcn-montserrat', cityId: 'bcn', category: 'daytrip', name: '몬세라트', nameLocal: 'Montserrat', latlng: [41.5933, 1.8376], note: '산악열차 타고 수도원까지', travel: '기차 1시간 30분' },
  { id: 'bcn-sitges', cityId: 'bcn', category: 'daytrip', name: '시체스', nameLocal: 'Sitges', latlng: [41.2370, 1.8059], note: '해변 마을', travel: '기차 40분' },
  { id: 'bcn-girona', cityId: 'bcn', category: 'daytrip', name: '지로나', nameLocal: 'Girona', latlng: [41.9794, 2.8214], note: '하루면 충분한 중세 도시', travel: '기차 40분' },

  // ───────── 마드리드
  { id: 'mad-stay', cityId: 'mad', category: 'stay', name: '쁘띠 팰리스 트리발', nameLocal: 'Petit Palace Triball', latlng: [40.4202, -3.7040], address: 'Calle Gonzalo Jiménez de Quesada 2, 28004 Madrid', note: '그란 비아 바로 옆' },
  { id: 'mad-atocha', cityId: 'mad', category: 'transit', name: '마드리드 아토차역', nameLocal: 'Madrid Puerta de Atocha', latlng: [40.4066, -3.6892] },
  { id: 'mad-airport', cityId: 'mad', category: 'transit', name: '마드리드 바라하스 공항', nameLocal: 'Aeropuerto Adolfo Suárez Madrid-Barajas', latlng: [40.4936, -3.5668], note: '귀국편 터미널 확인 필요' },
  { id: 'mad-metropolitano', cityId: 'mad', category: 'event', name: '리야드 에어 메트로폴리타노', nameLocal: 'Riyadh Air Metropolitano', latlng: [40.4362, -3.5995], note: '아틀레티코 홈구장, 메트로 7호선 Estadio Metropolitano' },
  { id: 'mad-ventas', cityId: 'mad', category: 'event', name: '라스 벤타스 투우장', nameLocal: 'Plaza de Toros de Las Ventas', latlng: [40.4320, -3.6630] },
  { id: 'mad-prado', cityId: 'mad', category: 'sight', name: '프라도 미술관', nameLocal: 'Museo del Prado', latlng: [40.4138, -3.6921], note: '저녁 무료입장 시간대 있음' },
  { id: 'mad-reina', cityId: 'mad', category: 'sight', name: '레이나 소피아 (게르니카)', nameLocal: 'Museo Reina Sofía', latlng: [40.4079, -3.6945] },
  { id: 'mad-palacio', cityId: 'mad', category: 'sight', name: '마드리드 왕궁', nameLocal: 'Palacio Real', latlng: [40.4180, -3.7143] },
  { id: 'mad-mayor', cityId: 'mad', category: 'sight', name: '마요르 광장', nameLocal: 'Plaza Mayor', latlng: [40.4155, -3.7074] },
  { id: 'mad-debod', cityId: 'mad', category: 'sight', name: '데보드 신전', nameLocal: 'Templo de Debod', latlng: [40.4240, -3.7178], note: '일몰 명소' },
  { id: 'mad-sanmiguel', cityId: 'mad', category: 'food', name: '산 미겔 시장', nameLocal: 'Mercado de San Miguel', latlng: [40.4154, -3.7090] },
  { id: 'mad-botin', cityId: 'mad', category: 'food', name: '보틴', nameLocal: 'Sobrino de Botín', latlng: [40.4141, -3.7080], note: '새끼돼지 통구이, 예약 권장' },
  { id: 'mad-sangines', cityId: 'mad', category: 'food', name: '산 히네스 (추로스)', nameLocal: 'Chocolatería San Ginés', latlng: [40.4168, -3.7068] },
  { id: 'mad-abuelo', cityId: 'mad', category: 'food', name: '라 카사 델 아부엘로', nameLocal: 'La Casa del Abuelo', latlng: [40.4163, -3.7015], note: '감바스 알 아히요' },
  { id: 'mad-toledo', cityId: 'mad', category: 'daytrip', name: '톨레도', nameLocal: 'Toledo', latlng: [39.8628, -4.0273], note: '중세 골목과 대성당', travel: '기차 33분' },
  { id: 'mad-segovia', cityId: 'mad', category: 'daytrip', name: '세고비아', nameLocal: 'Segovia', latlng: [40.9481, -4.1184], note: '로마 수도교', travel: '기차 30분' },

  // ───────── 포르투
  { id: 'opo-stay', cityId: 'opo', category: 'stay', name: '더 게이트', nameLocal: 'The Gate', latlng: [41.1478, -8.6087], address: 'R. de Sá da Bandeira 124, Porto', note: '볼량 시장, 상벤투역 도보권' },
  { id: 'opo-airport', cityId: 'opo', category: 'transit', name: '포르투 공항', nameLocal: 'Aeroporto Francisco Sá Carneiro', latlng: [41.2421, -8.6781], note: '메트로 E선으로 시내 약 30분' },
  { id: 'opo-campanha', cityId: 'opo', category: 'transit', name: '캄파냐역', nameLocal: 'Porto-Campanhã', latlng: [41.1488, -8.5856], note: '리스본행 장거리 열차 출발역' },
  { id: 'opo-saobento', cityId: 'opo', category: 'sight', name: '상벤투역 (아줄레주)', nameLocal: 'Estação de São Bento', latlng: [41.1456, -8.6106] },
  { id: 'opo-lello', cityId: 'opo', category: 'sight', name: '렐루 서점', nameLocal: 'Livraria Lello', latlng: [41.1469, -8.6149], note: '온라인 입장권' },
  { id: 'opo-clerigos', cityId: 'opo', category: 'sight', name: '클레리구스 탑', nameLocal: 'Torre dos Clérigos', latlng: [41.1458, -8.6140] },
  { id: 'opo-ribeira', cityId: 'opo', category: 'sight', name: '히베이라 강변', nameLocal: 'Cais da Ribeira', latlng: [41.1405, -8.6133] },
  { id: 'opo-luis', cityId: 'opo', category: 'sight', name: '동 루이스 1세 다리', nameLocal: 'Ponte Luís I', latlng: [41.1399, -8.6094], note: '상층 도보 횡단' },
  { id: 'opo-morro', cityId: 'opo', category: 'sight', name: '모후 정원 (일몰)', nameLocal: 'Jardim do Morro', latlng: [41.1373, -8.6093] },
  { id: 'opo-gaia', cityId: 'opo', category: 'sight', name: '가이아 포트와인 셀러', nameLocal: 'Vila Nova de Gaia', latlng: [41.1336, -8.6145], note: '셀러 투어 예약' },
  { id: 'opo-bolhao', cityId: 'opo', category: 'food', name: '볼량 시장', nameLocal: 'Mercado do Bolhão', latlng: [41.1497, -8.6058] },
  { id: 'opo-santiago', cityId: 'opo', category: 'food', name: '카페 산티아고 (프란세지냐)', nameLocal: 'Café Santiago', latlng: [41.1474, -8.6050] },
  { id: 'opo-majestic', cityId: 'opo', category: 'food', name: '마제스틱 카페', nameLocal: 'Majestic Café', latlng: [41.1472, -8.6066] },
  { id: 'opo-guimaraes', cityId: 'opo', category: 'daytrip', name: '기마랑이스', nameLocal: 'Guimarães', latlng: [41.4425, -8.2918], note: '포르투갈이 시작된 곳', travel: '기차 1시간 10분' },
  { id: 'opo-braga', cityId: 'opo', category: 'daytrip', name: '브라가', nameLocal: 'Braga', latlng: [41.5454, -8.4265], note: '봉 제수스 성당', travel: '기차 1시간' },
  { id: 'opo-douro', cityId: 'opo', category: 'daytrip', name: '도루 밸리 (피냥)', nameLocal: 'Pinhão', latlng: [41.1916, -7.5466], note: '와이너리 투어', travel: '기차 2시간 30분' },
  { id: 'opo-aveiro', cityId: 'opo', category: 'daytrip', name: '아베이루', nameLocal: 'Aveiro', latlng: [40.6405, -8.6538], note: '리스본 가는 길에 들르기 좋음', travel: '기차 1시간' },

  // ───────── 리스본
  { id: 'lis-stay', cityId: 'lis', category: 'stay', name: 'LX 아치 호텔', nameLocal: 'LX Arch Hotel', latlng: [38.7097, -9.1377], address: '100 Rua Augusta, Santa Maria Maior, Lisboa', note: '바이샤 중심, 코메르시우 광장 도보' },
  { id: 'lis-airport', cityId: 'lis', category: 'transit', name: '리스본 공항', nameLocal: 'Aeroporto Humberto Delgado', latlng: [38.7742, -9.1342], note: '메트로 빨간선' },
  { id: 'lis-apolonia', cityId: 'lis', category: 'transit', name: '산타 아폴로니아역', nameLocal: 'Santa Apolónia', latlng: [38.7139, -9.1225], note: '포르투발 열차 종착, 숙소 가까움' },
  { id: 'lis-comercio', cityId: 'lis', category: 'sight', name: '코메르시우 광장', nameLocal: 'Praça do Comércio', latlng: [38.7076, -9.1365] },
  { id: 'lis-castelo', cityId: 'lis', category: 'sight', name: '상 조르제 성', nameLocal: 'Castelo de São Jorge', latlng: [38.7139, -9.1335] },
  { id: 'lis-luzia', cityId: 'lis', category: 'sight', name: '산타 루지아 전망대 (알파마)', nameLocal: 'Miradouro de Santa Luzia', latlng: [38.7118, -9.1302] },
  { id: 'lis-monte', cityId: 'lis', category: 'sight', name: '세뇨라 두 몬트 전망대', nameLocal: 'Miradouro da Senhora do Monte', latlng: [38.7194, -9.1325], note: '일몰 명소' },
  { id: 'lis-belem', cityId: 'lis', category: 'sight', name: '벨렝 탑', nameLocal: 'Torre de Belém', latlng: [38.6916, -9.2160] },
  { id: 'lis-jeronimos', cityId: 'lis', category: 'sight', name: '제로니무스 수도원', nameLocal: 'Mosteiro dos Jerónimos', latlng: [38.6979, -9.2068] },
  { id: 'lis-lxfactory', cityId: 'lis', category: 'sight', name: 'LX 팩토리', nameLocal: 'LX Factory', latlng: [38.7037, -9.1783] },
  { id: 'lis-timeout', cityId: 'lis', category: 'food', name: '타임아웃 마켓', nameLocal: 'Time Out Market', latlng: [38.7068, -9.1458] },
  { id: 'lis-pasteis', cityId: 'lis', category: 'food', name: '파스테이스 드 벨렝', nameLocal: 'Pastéis de Belém', latlng: [38.6975, -9.2032] },
  { id: 'lis-manteigaria', cityId: 'lis', category: 'food', name: '만테이가리아 (에그타르트)', nameLocal: 'Manteigaria Chiado', latlng: [38.7108, -9.1435] },
  { id: 'lis-ramiro', cityId: 'lis', category: 'food', name: '세르베자리아 하미루', nameLocal: 'Cervejaria Ramiro', latlng: [38.7206, -9.1356], note: '해산물, 웨이팅' },
  { id: 'lis-sintra', cityId: 'lis', category: 'daytrip', name: '신트라 (페나 성)', nameLocal: 'Sintra', latlng: [38.7876, -9.3904], note: '페나 성, 시간 지정 입장', travel: '기차 40분' },
  { id: 'lis-cascais', cityId: 'lis', category: 'daytrip', name: '카스카이스', nameLocal: 'Cascais', latlng: [38.6979, -9.4215], note: '해변 마을', travel: '기차 40분' },
  { id: 'lis-roca', cityId: 'lis', category: 'daytrip', name: '호카 곶', nameLocal: 'Cabo da Roca', latlng: [38.7804, -9.4989], note: '유라시아 대륙 서쪽 끝', travel: '버스 1시간' },

  // ───────── 말라가
  { id: 'agp-stay', cityId: 'agp', category: 'stay', name: 'AT 빌라피엘 아타라사나스-플라자', nameLocal: 'AT Villafiel Atarazanas-Plaza', latlng: [36.7184, -4.4245], address: 'Plaza Enrique García-Herrera, 15, 29005 Málaga', note: '아타라사나스 시장 앞, 스튜디오(주방)' },
  { id: 'agp-airport', cityId: 'agp', category: 'transit', name: '말라가 공항', nameLocal: 'Aeropuerto de Málaga', latlng: [36.6749, -4.4991], note: 'C1 근교열차로 시내 약 15분' },
  { id: 'agp-zambrano', cityId: 'agp', category: 'transit', name: '마리아 삼브라노역', nameLocal: 'Málaga María Zambrano', latlng: [36.7114, -4.4320], note: '마드리드행 AVE' },
  { id: 'agp-alcazaba', cityId: 'agp', category: 'sight', name: '알카사바', nameLocal: 'Alcazaba', latlng: [36.7212, -4.4157] },
  { id: 'agp-gibralfaro', cityId: 'agp', category: 'sight', name: '히브랄파로 성 (전망)', nameLocal: 'Castillo de Gibralfaro', latlng: [36.7234, -4.4112] },
  { id: 'agp-picasso', cityId: 'agp', category: 'sight', name: '피카소 미술관', nameLocal: 'Museo Picasso Málaga', latlng: [36.7216, -4.4185] },
  { id: 'agp-cathedral', cityId: 'agp', category: 'sight', name: '말라가 대성당', nameLocal: 'Catedral de Málaga', latlng: [36.7201, -4.4196] },
  { id: 'agp-malagueta', cityId: 'agp', category: 'sight', name: '말라게타 해변', nameLocal: 'Playa de la Malagueta', latlng: [36.7189, -4.4078] },
  { id: 'agp-muelle', cityId: 'agp', category: 'sight', name: '무에예 우노', nameLocal: 'Muelle Uno', latlng: [36.7166, -4.4155] },
  { id: 'agp-atarazanas', cityId: 'agp', category: 'food', name: '아타라사나스 시장', nameLocal: 'Mercado de Atarazanas', latlng: [36.7181, -4.4243], note: '숙소 바로 앞' },
  { id: 'agp-pimpi', cityId: 'agp', category: 'food', name: '엘 핌피', nameLocal: 'El Pimpi', latlng: [36.7215, -4.4166] },
  { id: 'agp-guardia', cityId: 'agp', category: 'food', name: '안티구아 카사 데 과르디아', nameLocal: 'Antigua Casa de Guardia', latlng: [36.7186, -4.4228], note: '1840년 와인 바' },
  { id: 'agp-ronda', cityId: 'agp', category: 'daytrip', name: '론다', nameLocal: 'Ronda', latlng: [36.7423, -5.1671], note: '누에보 다리', travel: '버스 2시간' },
  { id: 'agp-nerja', cityId: 'agp', category: 'daytrip', name: '네르하', nameLocal: 'Nerja', latlng: [36.7455, -3.8754], note: '유럽의 발코니', travel: '버스 1시간' },
  { id: 'agp-frigiliana', cityId: 'agp', category: 'daytrip', name: '프리힐리아나', nameLocal: 'Frigiliana', latlng: [36.7908, -3.8958], note: '하얀 마을, 네르하와 묶어서', travel: '버스 1시간 10분' },
  { id: 'agp-caminito', cityId: 'agp', category: 'daytrip', name: '카미니토 델 레이', nameLocal: 'Caminito del Rey', latlng: [36.9309, -4.7862], note: '협곡 절벽에 붙은 산책로, 입장권 필수', travel: '기차와 버스 1시간 15분' },
  { id: 'agp-granada', cityId: 'agp', category: 'daytrip', name: '그라나다 (알함브라)', nameLocal: 'Alhambra, Granada', latlng: [37.1761, -3.5881], note: '알함브라, 입장권이 빨리 매진돼요', travel: '기차 1시간 10분' },
]

const runPlaces: Place[] = runs.map((r) => ({
  id: r.id,
  cityId: r.cityId,
  category: 'run',
  name: r.name,
  latlng: r.path[0],
  note: `${r.difficulty}, ${r.loop ? '한 바퀴' : '편도'}`,
  path: r.path,
  distanceKm: r.distanceKm,
}))

for (const p of places) {
  const extra = (details as Record<string, Partial<Place>>)[p.id]
  if (extra) Object.assign(p, extra, p.note ? { note: p.note } : {})
}
places.push(...(guide as unknown as Place[]), ...runPlaces)

export const placeById = Object.fromEntries([...places, ...townPlaces].map((p) => [p.id, p])) as Record<string, Place>
