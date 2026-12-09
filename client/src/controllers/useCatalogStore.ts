import { create } from 'zustand'
import { perfumeApi, type Perfume } from '../models/perfume'
import { getErrorMessage } from '../services/api'

interface CatalogState {
  perfumes: Perfume[]
  status: 'idle' | 'loading' | 'ready' | 'error'
  error: string | null
  load: (force?: boolean) => Promise<void>
  // Used by the admin panel so the public catalog reflects edits without a reload
  upsert: (perfume: Perfume) => void
  drop: (code: string) => void
}

// Same order as the server: featured first, then by code
const sorted = (list: Perfume[]) =>
  [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.code.localeCompare(b.code))

// The whole catalog is small, so it is fetched once and filtered in the browser
export const useCatalogStore = create<CatalogState>((set, get) => ({
  perfumes: [],
  status: 'idle',
  error: null,

  load: async (force = false) => {
    const { status } = get()
    if (status === 'loading' || (status === 'ready' && !force)) return
    set({ status: 'loading', error: null })
    try {
      set({ perfumes: await perfumeApi.list(), status: 'ready' })
    } catch (error) {
      set({ status: 'error', error: getErrorMessage(error, 'We could not load the scents right now.') })
    }
  },

  upsert: (perfume) =>
    set((s) => ({
      perfumes: sorted([...s.perfumes.filter((p) => p.code !== perfume.code), perfume]),
    })),

  drop: (code) => set((s) => ({ perfumes: s.perfumes.filter((p) => p.code !== code) })),
}))
