import { create } from 'zustand'

interface ToastState {
  message: string | null
  kind: 'info' | 'error'
  show: (message: string, kind?: 'info' | 'error') => void
  clear: () => void
}

let timer: ReturnType<typeof setTimeout> | undefined

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  kind: 'info',
  show: (message, kind = 'info') => {
    clearTimeout(timer)
    set({ message, kind })
    timer = setTimeout(() => set({ message: null }), 4500)
  },
  clear: () => {
    clearTimeout(timer)
    set({ message: null })
  },
}))

export const toast = {
  info: (message: string) => useToastStore.getState().show(message, 'info'),
  error: (message: string) => useToastStore.getState().show(message, 'error'),
}
