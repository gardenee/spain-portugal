import { dismissToast, useToast } from '../lib/toast'

export function Toast() {
  const toast = useToast()
  if (!toast) return null
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(98px+env(safe-area-inset-bottom))] z-[2100] flex justify-center lg:bottom-8">
      <div key={toast.id} className="pointer-events-auto flex min-h-12 w-full max-w-[420px] items-center gap-3 rounded-md bg-ink py-2 pr-2 pl-4 text-sm text-white shadow-2">
        <span className="flex-1">{toast.message}</span>
        {toast.action && (
          <button
            onClick={() => {
              toast.action!.run()
              dismissToast()
            }}
            className="h-9 rounded-full px-3.5 text-[13px] font-bold text-terra-300"
          >
            {toast.action.label}
          </button>
        )}
      </div>
    </div>
  )
}
