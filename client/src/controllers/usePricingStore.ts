import { create } from 'zustand'
import { pricingApi, type Pricing } from '../models/pricing'

interface PricingState {
  pricing: Pricing | null
  load: (force?: boolean) => Promise<void>
  set: (pricing: Pricing) => void
}

// Prices are tiny and shared by every card, so they are fetched once. If the request fails, the shop
// simply shows no prices instead of an error.
export const usePricingStore = create<PricingState>((set, get) => ({
  pricing: null,
  load: async (force = false) => {
    if (get().pricing && !force) return
    try {
      set({ pricing: await pricingApi.get() })
    } catch {
      /* prices are optional on the page */
    }
  },
  set: (pricing) => set({ pricing }),
}))
