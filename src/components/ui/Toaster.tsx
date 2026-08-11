import { useEffect } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { useToastStore, type ToastItem, type ToastVariant } from '@/stores/toastStore'

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'border-success/30 bg-success-bg text-success',
  error: 'border-danger/30 bg-danger-bg text-danger',
  info: 'border-mist bg-paper-pure text-ink',
}

const VARIANT_ICONS: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

function Toast({ toast }: { toast: ToastItem }) {
  const removeToast = useToastStore((s) => s.removeToast)
  const Icon = VARIANT_ICONS[toast.variant]

  useEffect(() => {
    const timer = setTimeout(() => removeToast(toast.id), 3500)
    return () => clearTimeout(timer)
  }, [toast.id, removeToast])

  return (
    <div
      role="status"
      className={`flex items-start gap-3 border p-4 shadow-product text-sm min-w-72 max-w-sm animate-toast-in ${VARIANT_STYLES[toast.variant]}`}
    >
      <Icon size={18} className="shrink-0 mt-0.5" />
      <p className="flex-1 font-medium">{toast.message}</p>
      <button
        onClick={() => removeToast(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
      >
        <X size={16} />
      </button>
    </div>
  )
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} />
      ))}
    </div>
  )
}
