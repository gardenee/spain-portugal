import { AlarmClock } from 'lucide-react'
import { fmtMD } from '../lib/date'
import { useTodos } from '../lib/todo'

export function Summary() {
  const todos = useTodos()
  const left = todos.filter((t) => t.status !== 'done')
  const doable = left.filter((t) => t.status !== 'waiting')
  const urgent = left.filter((t) => t.status === 'urgent' || t.status === 'overdue')
  const done = todos.length - left.length
  const next = doable[0]

  return (
    <a href="#/todos" className="block rounded-xl bg-ink p-5 text-white shadow-2">
      <div className="text-[13px] text-white/60">남은 할 일</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="tnum text-[44px] leading-none font-extrabold tracking-[-0.03em]">{left.length}</span>
        <span className="text-white/75">
          개, {urgent.length > 0 ? `마감 임박 ${urgent.length}개` : `지금 할 수 있는 건 ${doable.length}개`}
        </span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/12">
        <b className="block h-full rounded-full bg-terra-300" style={{ width: `${Math.max(3, (done / todos.length) * 100)}%` }} />
      </div>
      <div className="mt-2 text-xs text-white/55">{todos.length}개 중 {done}개 끝냈어요</div>
      {next && next.dueAt && (
        <div className="mt-4 flex items-center gap-3 rounded-md bg-white/8 px-3.5 py-3">
          <AlarmClock className="size-[18px] shrink-0 text-terra-300" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{next.title}</div>
            <div className="mt-px text-xs text-white/60">{fmtMD(next.dueAt)}까지</div>
          </div>
          <div className="tnum ml-auto text-[17px] font-extrabold">{next.status === 'overdue' ? '지남' : `D-${next.daysLeft}`}</div>
        </div>
      )}
    </a>
  )
}
