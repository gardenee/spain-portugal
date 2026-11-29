import { useMemo } from 'react'
import { todos as baseTodos } from '../data/todos'
import type { Todo } from '../data/types'
import { diffDays, fmtMD, todayISO, toISO } from './date'
import { hideItem, unhideItem, useHiddenIds } from './hidden'
import { newId, put, remove, useEntries } from './store'
import { showToast } from './toast'

export type TodoStatus = 'overdue' | 'urgent' | 'open' | 'waiting' | 'done'

export interface TodoView extends Todo {
  status: TodoStatus
  custom: boolean
  daysLeft?: number
  doneLabel?: string
  memo?: string
}

export interface TodoEdit {
  title?: string
  category?: Todo['category']
  openAt?: string
  dueAt?: string
  memo?: string
}

interface DoneMark {
  done: boolean
  at: string
}

const URGENT_DAYS = 14
const ORDER: TodoStatus[] = ['overdue', 'urgent', 'open', 'waiting', 'done']

export function statusOf(todo: Todo, done: boolean, today: string): TodoStatus {
  if (done) return 'done'
  if (todo.openAt && today < todo.openAt) return 'waiting'
  if (todo.dueAt) {
    const left = diffDays(today, todo.dueAt)
    if (left < 0) return 'overdue'
    if (left <= URGENT_DAYS) return 'urgent'
  }
  return 'open'
}

export function useTodos(): TodoView[] {
  const doneMap = useEntries<DoneMark>('done')
  const custom = useEntries<Todo>('todo')
  const edits = useEntries<TodoEdit>('todoEdit')
  const hidden = useHiddenIds('todo')
  return useMemo(() => {
    const today = todayISO()
    const all = [...baseTodos.map((t) => ({ ...t, custom: false })), ...Object.values(custom).map((t) => ({ ...t, custom: true }))]
    return all
      .filter((t) => !hidden.has(t.id))
      .map((raw) => {
        const e = edits[raw.id]
        const t = e
          ? { ...raw, title: e.title || raw.title, category: e.category ?? raw.category, openAt: e.openAt === undefined ? raw.openAt : e.openAt || undefined, dueAt: e.dueAt === undefined ? raw.dueAt : e.dueAt || undefined, memo: e.memo || undefined }
          : raw
        const mark = doneMap[t.id]
        return {
          ...t,
          status: statusOf(t, !!mark?.done, today),
          daysLeft: t.dueAt ? diffDays(today, t.dueAt) : undefined,
          doneLabel: mark?.done ? `${fmtMD(mark.at)} 완료` : undefined,
        }
      })
      .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || (a.dueAt ?? '9').localeCompare(b.dueAt ?? '9'))
  }, [doneMap, custom, edits, hidden])
}

export function toggleTodo(todo: TodoView) {
  const done = todo.status !== 'done'
  put<DoneMark>('done', todo.id, { done, at: toISO(new Date()) })
}

export function addTodo(todo: Omit<Todo, 'id'>) {
  const id = `c-${newId()}`
  put<Todo>('todo', id, { ...todo, id })
  return id
}

export function deleteTodo(todo: TodoView) {
  hideItem('todo', todo.id)
  showToast(`'${todo.title}'을 삭제했어요`, { label: '되돌리기', run: () => unhideItem('todo', todo.id) })
}

export function editTodo(id: string, edit: TodoEdit) {
  const base = baseTodos.find((t) => t.id === id)
  const changed: TodoEdit = {}
  if (edit.title && edit.title !== base?.title) changed.title = edit.title
  if (edit.category && edit.category !== base?.category) changed.category = edit.category
  if (edit.openAt !== undefined && edit.openAt !== (base?.openAt ?? '')) changed.openAt = edit.openAt
  if (edit.dueAt !== undefined && edit.dueAt !== (base?.dueAt ?? '')) changed.dueAt = edit.dueAt
  if (edit.memo) changed.memo = edit.memo
  if (Object.keys(changed).length) put<TodoEdit>('todoEdit', id, changed)
  else remove('todoEdit', id)
}

export function useHiddenTodos(): { id: string; title: string }[] {
  const custom = useEntries<Todo>('todo')
  const edits = useEntries<TodoEdit>('todoEdit')
  const hidden = useHiddenIds('todo')
  return [...baseTodos, ...Object.values(custom)]
    .filter((t) => hidden.has(t.id))
    .map((t) => ({ id: t.id, title: edits[t.id]?.title || t.title }))
}

export function restoreTodo(id: string) {
  unhideItem('todo', id)
}
