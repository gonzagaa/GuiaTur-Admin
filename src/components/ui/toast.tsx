import * as React from 'react'
import { cn } from '@/lib/utils'

type ToastKind = 'success' | 'error' | 'info'
interface Toast {
  id: number
  message: string
  kind: ToastKind
}

interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Toast[]>([])
  const idRef = React.useRef(0)

  const toast = React.useCallback(
    (message: string, kind: ToastKind = 'info') => {
      const id = ++idRef.current
      setItems((prev) => [...prev, { id, message, kind }])
      setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== id))
      }, 3500)
    },
    [],
  )

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              'rounded-md border px-4 py-2 text-sm shadow-lg min-w-[220px]',
              t.kind === 'success' &&
                'border-success bg-success/15 text-success',
              t.kind === 'error' && 'border-danger bg-danger/15 text-danger',
              t.kind === 'info' &&
                'border-border bg-surface-2 text-foreground',
            )}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
