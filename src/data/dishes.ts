import data from './dishes.json'
import { cityById } from './cities'
import type { City, CityId, Place } from './types'

export type DishKind = '식사' | '타파스와 간식' | '디저트와 빵' | '음료'

export interface Dish {
  id: string
  country: City['country']
  kind: DishKind
  name: string
  nameLocal: string
  what: string
  where: (CityId | 'any')[]
  tip?: string
  wiki?: { lang: string; title: string }
}

export const dishes = data as unknown as Dish[]
export const dishById = Object.fromEntries(dishes.map((d) => [d.id, d])) as Record<string, Dish>
export const DISH_KINDS: DishKind[] = ['식사', '타파스와 간식', '디저트와 빵', '음료']

const KEYWORDS: Record<string, string[]> = {
  'es-paella': ['빠에야', '파에야'],
  'es-jamon-iberico': ['하몽', '하몬'],
  'es-tortilla': ['또르띠야', '토르티야'],
  'es-patatas-bravas': ['브라바스'],
  'es-pa-amb-tomaquet': ['판 콘 토마테', '토마토 빵'],
  'es-bomba': ['봄바'],
  'es-crema-catalana': ['크레마 카탈라나'],
  'es-bocadillo-de-calamares': ['오징어 샌드위치', '칼라마레스'],
  'es-cocido-madrileno': ['코시도', '꼬시도'],
  'es-churros-con-chocolate': ['추로스'],
  'es-espetos-de-sardinas': ['에스페토'],
  'es-fritura-malaguena': ['생선튀김', '멸치 튀김'],
  'es-porra-antequerana': ['포라 안테'],
  'es-vermut': ['베르무트', '베르뭇'],
  'es-tinto-de-verano': ['띤또', '틴토 데 베라노'],
  'pt-pastel-de-nata': ['나타', '에그타르트'],
  'pt-francesinha': ['프란세지냐'],
  'pt-tripas-a-moda-do-porto': ['곱창', '트리파스'],
  'pt-bifana': ['비파나'],
  'pt-sardinhas-assadas': ['정어리'],
  'pt-bacalhau-a-bras': ['아 브라스'],
  'pt-polvo-a-lagareiro': ['문어'],
  'pt-caldo-verde': ['칼두 베르드'],
  'pt-arroz-de-marisco': ['해물밥', '해산물 밥'],
  'pt-port-wine': ['포트와인', '포트 와인', '토니 포트', '루비 포트', '빈티지 포트', '화이트 포트'],
  'pt-ginjinha': ['진지냐'],
  'pt-vinho-verde': ['비뉴 베르드'],
}

export function dishesFor(place: Place): Dish[] {
  if (place.category !== 'food') return []
  const country = cityById[place.cityId]?.country
  const text = [place.name, place.mustTry, place.note].filter(Boolean).join(' ')
  const ids = new Set(place.dishes ?? [])
  for (const [id, words] of Object.entries(KEYWORDS)) if (words.some((w) => text.includes(w))) ids.add(id)
  return [...ids].map((id) => dishById[id]).filter((d) => d && d.country === country)
}

export function placesFor(dish: Dish, all: Place[]): Place[] {
  return all.filter((p) => dishesFor(p).includes(dish))
}
