import { Dialog, DialogPortal, DialogOverlay, DialogContent, DialogClose, DialogTitle, DialogDescription } from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { clsx } from 'clsx'
import { forwardRef } from 'react'

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  showClose?: boolean
}

export function Modal({ open, onOpenChange, title, description, children, size = 'md', showClose = true }: ModalProps) {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-4xl',
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm animate-fade-in z-50" />
        <DialogContent className={clsx(
          'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-h-[90vh] overflow-hidden',
          'glass-floating-dock rounded-3xl shadow-2xl animate-slide-up z-50',
          'focus:outline-none',
          sizeClasses[size]
        )}>
          {(title || showClose) && (
            <div className="flex items-start justify-between gap-4 p-6 border-b border-pure-border dark:border-noir-700">
              <div>
                {title && <DialogTitle className="text-xl font-bold text-noir-900 dark:text-pure-white">{title}</DialogTitle>}
                {description && <DialogDescription className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{description}</DialogDescription>}
              </div>
              {showClose && (
                <DialogClose asChild>
                  <button className="p-2 rounded-xl text-neutral-400 hover:text-noir-900 dark:text-neutral-500 dark:hover:text-pure-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </DialogClose>
              )}
            </div>
          )}
          <div className="p-6 max-h-[calc(90vh-120px)] overflow-y-auto">
            {children}
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

interface ConfirmModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  variant?: 'danger' | 'primary'
  loading?: boolean
}

export function ConfirmModal({ open, onOpenChange, title, message, confirmText = 'Confirm', cancelText = 'Cancel', onConfirm, variant = 'primary', loading = false }: ConfirmModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} size="sm">
      <p className="text-neutral-600 dark:text-neutral-300 mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <button onClick={() => onOpenChange(false)} disabled={loading} className="px-4 py-2 rounded-xl text-sm font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
          {cancelText}
        </button>
        <button
          onClick={() => { onConfirm(); onOpenChange(false); }}
          disabled={loading}
          className={clsx(
            'px-4 py-2 rounded-xl text-sm font-semibold transition-colors',
            variant === 'danger'
              ? 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300'
              : 'btn-crimson text-white'
          )}
        >
          {loading ? '...' : confirmText}
        </button>
      </div>
    </Modal>
  )
}