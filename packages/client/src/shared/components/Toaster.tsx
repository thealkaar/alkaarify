import { X } from 'lucide-react'
import { clsx } from 'clsx'
import { useToast } from '../context/ToastContext'
export { toast } from '../context/ToastContext'

interface ToastProps {
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
  action?: { label: string; onClick: () => void }
  onDismiss: () => void
}

function ToastItem({ message, type = 'info', action, onDismiss }: ToastProps) {
  const variants = {
    success: 'bg-green-50 border-green-200 text-green-900 dark:bg-green-950/30 dark:border-green-800 dark:text-green-100',
    error: 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/30 dark:border-red-800 dark:text-red-100',
    info: 'bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-950/30 dark:border-blue-800 dark:text-blue-100',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-900 dark:bg-yellow-950/30 dark:border-yellow-800 dark:text-yellow-100',
  }

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
    warning: '⚠',
  }

  return (
    <div className={clsx('flex items-start gap-3 p-4 rounded-xl border shadow-lg min-w-[300px] max-w-md', variants[type])}>
      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center font-bold text-lg">{icons[type]}</div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm">{message}</p>
      </div>
      {action && (
        <button className="text-xs font-medium underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-crimson-500 rounded" onClick={action.onClick}>
          {action.label}
        </button>
      )}
      <button onClick={onDismiss} className="flex-shrink-0 p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors" aria-label="Dismiss">
        <X className="w-4 h-4 opacity-50 hover:opacity-100" />
      </button>
    </div>
  )
}

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[320px] sm:w-[380px]">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          message={toast.message}
          type={toast.type}
          action={toast.action}
          onDismiss={() => dismiss(toast.id)}
        />
      ))}
    </div>
  )
}