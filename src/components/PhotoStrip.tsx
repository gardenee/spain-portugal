import { ImagePlus, LoaderCircle, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { addPhotos, removePhoto, usePhotos, type Photo } from '../lib/photos'
import { cx } from './meta'

export function PhotoStrip({ owner, compact = false, className }: { owner: string; compact?: boolean; className?: string }) {
  const photos = usePhotos(owner)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<Photo | null>(null)

  const pick = () => input.current?.click()
  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    await addPhotos(owner, photos, files)
    setBusy(false)
    if (input.current) input.current.value = ''
  }

  const fileInput = <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />

  if (!photos.length && compact) {
    return (
      <div className={className}>
        {fileInput}
        <button onClick={pick} disabled={busy} className="inline-flex h-[30px] items-center gap-1.5 rounded-full bg-surface px-3 text-xs font-semibold text-ink-2 shadow-[inset_0_0_0_1.5px_var(--stroke)]">
          {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
          사진 추가
        </button>
      </div>
    )
  }

  return (
    <div className={cx('grid grid-cols-4 gap-1.5', className)}>
      {fileInput}
      {photos.map((p) => (
        <button key={p.path} onClick={() => setOpen(p)} className="aspect-square overflow-hidden rounded-[10px] bg-sunken">
          <img src={p.url} alt="" loading="lazy" className="size-full object-cover" />
        </button>
      ))}
      <button onClick={pick} disabled={busy} aria-label="사진 추가" className="grid aspect-square place-items-center rounded-[10px] bg-surface text-muted shadow-[inset_0_0_0_1.5px_var(--color-line)]">
        {busy ? <LoaderCircle className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[2200] flex flex-col bg-ink/95" onClick={() => setOpen(null)}>
            <div className="flex justify-between p-3 pt-[max(12px,env(safe-area-inset-top))]">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  removePhoto(owner, photos, open)
                  setOpen(null)
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white/85"
              >
                <Trash2 className="size-4" />삭제
              </button>
              <button aria-label="닫기" className="grid size-10 place-items-center rounded-full text-white"><X className="size-6" /></button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center p-4">
              <img src={open.url} alt="" className="max-h-full max-w-full rounded-md object-contain" />
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
