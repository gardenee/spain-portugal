import { getEntries, put, remove, useEntries } from './store'

const KIND = 'hidden'
const key = (type: string, id: string) => `${type}:${id}`

export function hideItem(type: 'booking' | 'todo' | 'expense' | 'runlog', id: string) {
  put(KIND, key(type, id), { at: new Date().toISOString() })
}

export function unhideItem(type: 'booking' | 'todo' | 'expense' | 'runlog', id: string) {
  remove(KIND, key(type, id))
}

export function hiddenIds(type: 'booking' | 'todo' | 'expense' | 'runlog', source = getEntries<unknown>(KIND)): Set<string> {
  const prefix = `${type}:`
  return new Set(Object.keys(source).filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length)))
}

export function useHiddenIds(type: 'booking' | 'todo' | 'expense' | 'runlog') {
  return hiddenIds(type, useEntries<unknown>(KIND))
}
