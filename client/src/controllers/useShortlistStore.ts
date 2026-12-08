import { create } from 'zustand'
import { storage } from '../utils/storage'
import { toast } from './useToastStore'

const KEY = 'ms_shortlist'
// The server accepts at most 10 perfumes per WhatsApp chat
export const MAX_SHORTLIST = 10

interface ShortlistState {
  codes: string[]
  toggle: (code: string) => void
  remove: (code: string) => void
  clear: () => void
}

const save = (codes: string[]) => storage.set(KEY, codes)

export const useShortlistStore = create<ShortlistState>((set, get) => ({
  codes: storage.get<string[]>(KEY, []).filter((c) => typeof c === 'string').slice(0, MAX_SHORTLIST),

  toggle: (code) => {
    const { codes } = get()
    if (codes.includes(code)) {
      const next = codes.filter((c) => c !== code)
      save(next)
      set({ codes: next })
    } else if (codes.length >= MAX_SHORTLIST) {
      toast.info(`Your shortlist is full (${MAX_SHORTLIST} scents). Remove one to add another.`)
    } else {
      const next = [...codes, code]
      save(next)
      set({ codes: next })
    }
  },

  remove: (code) => {
    const next = get().codes.filter((c) => c !== code)
    save(next)
    set({ codes: next })
  },

  clear: () => {
    save([])
    set({ codes: [] })
  },
}))
