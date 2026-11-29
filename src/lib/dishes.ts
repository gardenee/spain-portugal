import { useEffect, useState } from 'react'
import type { Dish } from '../data/dishes'
import { toISO } from './date'
import { put, useEntries } from './store'

interface EatenMark {
  eaten: boolean
  at: string
}

export function useEaten(): Set<string> {
  const marks = useEntries<EatenMark>('eaten')
  return new Set(Object.entries(marks).filter(([, m]) => m.eaten).map(([id]) => id))
}

export function toggleEaten(id: string, eaten: boolean) {
  put<EatenMark>('eaten', id, { eaten: !eaten, at: toISO(new Date()) })
}

const CACHE_KEY = 'hm:wiki'

function readCache(): Record<string, string | null> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') as Record<string, string | null>
  } catch {
    return {}
  }
}

const inflight = new Map<string, Promise<string | null>>()

async function fetchThumb({ lang, title }: NonNullable<Dish['wiki']>): Promise<string | null> {
  const res = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
  if (!res.ok) return null
  const data = (await res.json()) as { thumbnail?: { source: string } }
  return data.thumbnail?.source ?? null
}

// 위키미디어는 정해진 폭만 허용해서 330, 500, 960 중에서 골라 써요.
export function useDishPhoto(dish: Dish, width: 330 | 500 | 960 = 500): string | null {
  const key = dish.wiki ? `${dish.wiki.lang}:${dish.wiki.title}` : ''
  const [src, setSrc] = useState<string | null>(() => (key ? (readCache()[key] ?? null) : null))

  useEffect(() => {
    if (!dish.wiki || key in readCache()) return
    if (!inflight.has(key)) {
      inflight.set(
        key,
        fetchThumb(dish.wiki)
          .catch(() => null)
          .then((s) => {
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify({ ...readCache(), [key]: s }))
            } catch {
              /* storage unavailable */
            }
            return s
          }),
      )
    }
    let alive = true
    inflight.get(key)!.then((s) => alive && setSrc(s))
    return () => {
      alive = false
    }
  }, [dish.wiki, key])

  return src?.replace(/\/\d+px-/, `/${width}px-`) ?? null
}
