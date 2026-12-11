import { api } from '../services/api'
import type { PerfumeLine } from './perfume'

export interface LinePrice {
  price: number | null
  // The lower price while an offer is running
  salePrice: number | null
}

// What shoppers see right now (the server already checked the offer's dates)
export interface Pricing {
  currency: 'KES'
  lines: Record<PerfumeLine, LinePrice>
  promo: { label: string; endsAt: string | null } | null
}

export type LinePrices = Record<PerfumeLine, number | null>

// What the owner edits
export interface PricingSettings {
  prices: LinePrices
  promo: { active: boolean; label: string; prices: LinePrices; endsAt: string | null }
}

export const pricingApi = {
  async get(): Promise<Pricing> {
    const { data } = await api.get<Pricing>('/pricing')
    return data
  },
  async getSettings(): Promise<PricingSettings> {
    const { data } = await api.get<{ data: PricingSettings }>('/pricing/settings')
    return data.data
  },
  // endsAt is sent as a plain date (2026-12-31); the server treats it as the end of that day in Nairobi
  async save(input: PricingSettings): Promise<PricingSettings> {
    const { data } = await api.put<{ data: PricingSettings }>('/pricing', input)
    return data.data
  },
}
