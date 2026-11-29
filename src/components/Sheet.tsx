import { Trash2, X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cx } from './meta'

export function Sheet({ title, onClose, children, footer, onDelete }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; onDelete?: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-ink/40 lg:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full flex-col rounded-t-[28px] bg-paper shadow-2 lg:max-w-[440px] lg:rounded-[28px]"
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="text-[17px] font-bold">{title}</h2>
          <button onClick={onClose} aria-label="닫기" className="grid size-9 place-items-center rounded-full text-ink-2 hover:bg-sunken"><X className="size-5" /></button>
        </div>
        <div className="soft-scroll grid gap-3 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && (
          <div className={cx('grid gap-2 px-5 pt-2 pb-[max(20px,env(safe-area-inset-bottom))]', onDelete ? 'grid-cols-[auto_1fr_1fr]' : 'grid-cols-2')}>
            {onDelete && (
              <button
                onClick={onDelete}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-danger-bg px-4 text-sm font-semibold text-danger transition active:scale-[.97]"
              >
                <Trash2 className="size-[18px]" />삭제
              </button>
            )}
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block rounded-sm bg-surface px-3.5 py-2.5 shadow-[inset_0_0_0_1.5px_var(--color-line)] focus-within:shadow-[inset_0_0_0_1.5px_var(--stroke)]', className)}>
      <div className="text-xs font-medium text-muted">{label}</div>
      {children}
    </label>
  )
}

export const inputClass = 'mt-0.5 w-full bg-transparent text-[15px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted'

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-full bg-sunken p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx('h-9 flex-1 rounded-full text-[13px] font-semibold', value === o.value ? 'bg-surface text-ink shadow-1' : 'text-ink-2')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
