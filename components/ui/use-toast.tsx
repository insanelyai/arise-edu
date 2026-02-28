import { useState, useCallback } from "react"

type ToastType = "default" | "destructive"

export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: ToastType
}

interface UseToastReturn {
  toast: (props: Omit<Toast, "id">) => void
  dismiss: (id: string) => void
  toasts: Toast[]
}

export function useToast(): UseToastReturn {
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback(
    ({ ...props }: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).substring(2, 9)
      const newToast = { id, ...props }
      
      setToasts((prevToasts) => [...prevToasts, newToast])
      
      // Auto-dismiss after 5 seconds
      setTimeout(() => {
        setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id))
      }, 5000)
      
      return id
    },
    []
  )

  const dismiss = useCallback((id: string) => {
    setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id))
  }, [])

  return {
    toast,
    dismiss,
    toasts,
  }
} 