import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { useMemo, useSyncExternalStore } from 'react'

export interface Entry<T = unknown> {
  kind: string
  id: string
  data: T
  deleted: boolean
  updated_at: string
}

export type SyncStatus = 'local' | 'synced' | 'syncing' | 'offline'

const CACHE_KEY = 'hm:entries'
const QUEUE_KEY = 'hm:queue'
const TABLE = 'entries'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined
const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null

const keyOf = (kind: string, id: string) => `${kind}:${id}`

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}

let entries: Record<string, Entry> = read(CACHE_KEY, {})
let queue: Record<string, Entry> = read(QUEUE_KEY, {})
let status: SyncStatus = supabase ? 'syncing' : 'local'
const listeners = new Set<() => void>()

function emit() {
  write(CACHE_KEY, entries)
  write(QUEUE_KEY, queue)
  listeners.forEach((fn) => fn())
}

function setStatus(next: SyncStatus) {
  if (status === next) return
  status = next
  listeners.forEach((fn) => fn())
}

function merge(incoming: Entry[]) {
  const next = { ...entries }
  for (const e of incoming) {
    const key = keyOf(e.kind, e.id)
    const local = next[key]
    if (queue[key] || (local && local.updated_at > e.updated_at)) continue
    next[key] = e
  }
  entries = next
  emit()
}

async function flush() {
  if (!supabase) return
  const pending = Object.values(queue)
  if (!navigator.onLine) return setStatus('offline')
  if (pending.length === 0) return setStatus('synced')
  setStatus('syncing')
  const { error } = await supabase.from(TABLE).upsert(pending)
  if (error) return setStatus('offline')
  const sent = new Set<Entry>(pending)
  queue = Object.fromEntries(Object.entries(queue).filter(([, e]) => !sent.has(e)))
  emit()
  setStatus(Object.keys(queue).length ? 'syncing' : 'synced')
}

async function pull() {
  if (!supabase) return
  if (!navigator.onLine) return setStatus('offline')
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) return setStatus('offline')
  merge(data as Entry[])
  await flush()
}

function init() {
  if (!supabase) return
  pull()
  supabase
    .channel('entries')
    .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, (payload) => {
      if (payload.new && 'kind' in payload.new) merge([payload.new as Entry])
    })
    .subscribe()
  window.addEventListener('online', pull)
  window.addEventListener('offline', () => setStatus('offline'))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') pull()
  })
}

init()

export function put<T>(kind: string, id: string, data: T, deleted = false) {
  const entry: Entry<T> = { kind, id, data, deleted, updated_at: new Date().toISOString() }
  const key = keyOf(kind, id)
  entries = { ...entries, [key]: entry }
  queue = { ...queue, [key]: entry }
  emit()
  flush()
}

export function remove(kind: string, id: string) {
  put(kind, id, {}, true)
}

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useEntries<T>(kind: string): Record<string, T> {
  const all = useSyncExternalStore(subscribe, () => entries)
  return useMemo(() => {
    const out: Record<string, T> = {}
    for (const e of Object.values(all)) {
      if (e.kind === kind && !e.deleted) out[e.id] = e.data as T
    }
    return out
  }, [all, kind])
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribe, () => status)
}

export function getEntries<T>(kind: string): Record<string, T> {
  const out: Record<string, T> = {}
  for (const e of Object.values(entries)) {
    if (e.kind === kind && !e.deleted) out[e.id] = e.data as T
  }
  return out
}

export function getSupabase() {
  return supabase
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}
