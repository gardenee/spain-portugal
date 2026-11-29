import { useSyncExternalStore } from 'react'

export type Page = 'home' | 'days' | 'bookings' | 'todos' | 'map' | 'money' | 'run' | 'food' | 'tips'

const PAGES: Page[] = ['home', 'days', 'bookings', 'todos', 'map', 'money', 'run', 'food', 'tips']

export interface Route {
  page: Page
  param?: string
}

function parseHash(hash: string): Route {
  const [page, param] = hash.replace(/^#\/?/, '').split('/')
  return { page: PAGES.includes(page as Page) ? (page as Page) : 'home', param: param ? decodeURIComponent(param) : undefined }
}

const subscribe = (fn: () => void) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  return parseHash(hash)
}

export function href(page: Page, param?: string): string {
  return `#/${page}${param ? `/${encodeURIComponent(param)}` : ''}`
}
