import { useMemo } from 'react'
import { hideItem, unhideItem, useHiddenIds } from './hidden'
import { newId, put, useEntries } from './store'
import { showToast } from './toast'

export type Feel = '가뿐했어요' | '딱 좋았어요' | '힘들었어요'

export interface RunLog {
  id: string
  runId: string
  date: string
  distanceKm: number
  seconds: number
  feel?: Feel
  memo?: string
}

const KIND = 'runlog'

export function useRunLogs(runId?: string): RunLog[] {
  const all = useEntries<RunLog>(KIND)
  const hidden = useHiddenIds('runlog')
  return useMemo(
    () =>
      Object.values(all)
        .filter((l) => !hidden.has(l.id) && (!runId || l.runId === runId))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [all, hidden, runId],
  )
}

export function saveRunLog(log: Omit<RunLog, 'id'> & { id?: string }) {
  const id = log.id ?? `run-${newId()}`
  put<RunLog>(KIND, id, { ...log, id })
}

export function deleteRunLog(log: RunLog) {
  hideItem('runlog', log.id)
  showToast('달린 기록을 삭제했어요', { label: '되돌리기', run: () => unhideItem('runlog', log.id) })
}
