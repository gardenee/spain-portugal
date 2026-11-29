import { useSyncExternalStore } from 'react'

export interface ToastState {
  id: number
  message: string
  action?: { label: string; run: () => void }
}

let current: ToastState | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((fn) => fn())

export function showToast(message: string, action?: ToastState['action']) {
  current = { id: Date.now(), message, action }
  clearTimeout(timer)
  timer = setTimeout(dismissToast, 5000)
  emit()
}

export function dismissToast() {
  current = null
  emit()
}

export function useToast() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => current,
  )
}
