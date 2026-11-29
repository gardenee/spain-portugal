import { ChevronDown, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { cx } from './meta'

export function HiddenList({ label, items, onRestore }: { label: string; items: { id: string; title: string }[]; onRestore: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  if (!items.length) return null
  return (
    <div className="mt-8">
      <button onClick={() => setOpen(!open)} className="mx-1 flex items-center gap-1 text-[13px] font-semibold text-muted">
        삭제한 {label} {items.length}개
        <ChevronDown className={cx('size-4 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-2.5 rounded-lg bg-surface p-1 shadow-1">
          {items.map((it, i) => (
            <div key={it.id} className={cx('flex items-center gap-3 px-3 py-2.5', i > 0 && 'border-t border-line')}>
              <span className="min-w-0 flex-1 truncate text-sm text-ink-2">{it.title}</span>
              <button onClick={() => onRestore(it.id)} className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-ink">
                <RotateCcw className="size-3.5" />되돌리기
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
