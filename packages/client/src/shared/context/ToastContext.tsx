import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: string
  message: string
  type: ToastType
  action?: { label: string; onClick: () => void }
}

interface ToastContextType {
  toasts: Toast[]
  toast: (message: string, type?: ToastType, action?: { label: string; onClick: () => void }) => void
  success: (message: string, action?: { label: string; onClick: () => void }) => void
  error: (message: string, action?: { label: string; onClick: () => void }) => void
  info: (message: string, action?: { label: string; onClick: () => void }) => void
  warning: (message: string, action?: { label: string; onClick: () => void }) => void
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((message: string, type: ToastType = 'info', action?: { label: string; onClick: () => void }) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type, action }])

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 5000)
  }, [])

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  useEffect(() => {
    const handleToast = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string; type: ToastType; action?: Toast['action'] }>).detail
      addToast(detail.message, detail.type, detail.action)
    }

    window.addEventListener('alkaarify-toast', handleToast)
    return () => window.removeEventListener('alkaarify-toast', handleToast)
  }, [addToast])

  return (
    <ToastContext.Provider value={{
      toasts,
      toast: addToast,
      success: (message, action) => addToast(message, 'success', action),
      error: (message, action) => addToast(message, 'error', action),
      info: (message, action) => addToast(message, 'info', action),
      warning: (message, action) => addToast(message, 'warning', action),
      dismiss,
    }}>
      {children}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within a ToastProvider')
  return context
}

export const toast = {
  toast: (message: string, type: ToastType = 'info', action?: Toast['action']) => {
    window.dispatchEvent(new CustomEvent('alkaarify-toast', { detail: { message, type, action } }))
  },
  success: (message: string, action?: Toast['action']) => {
    window.dispatchEvent(new CustomEvent('alkaarify-toast', { detail: { message, type: 'success', action } }))
  },
  error: (message: string, action?: Toast['action']) => {
    window.dispatchEvent(new CustomEvent('alkaarify-toast', { detail: { message, type: 'error', action } }))
  },
  info: (message: string, action?: Toast['action']) => {
    window.dispatchEvent(new CustomEvent('alkaarify-toast', { detail: { message, type: 'info', action } }))
  },
  warning: (message: string, action?: Toast['action']) => {
    window.dispatchEvent(new CustomEvent('alkaarify-toast', { detail: { message, type: 'warning', action } }))
  },
}