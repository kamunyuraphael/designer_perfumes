import { create } from 'zustand'
import { perfumeApi, type Perfume } from '../models/perfume'
import { getErrorMessage } from '../services/api'

interface CatalogState {
  perfumes: Perfume[]
  status: 'idle' | 'loading' | 'ready' | 'error'
  error: string | null
  load: (force?: boolean) => Promise<void>
}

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
}))
