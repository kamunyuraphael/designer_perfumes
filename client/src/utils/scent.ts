import type { Perfume, ScentFamily } from '../models/perfume'

// Short, friendly names used on filter chips and cards
export const FAMILY_LABEL: Record<ScentFamily, string> = {
  'Fresh & Citrus': 'Fresh',
  'Woody & Spicy': 'Woody',
  'Oriental & Oud': 'Warm & Amber',
  'Floral & Sweet': 'Floral & Sweet',
}

// Bottle backdrop colours from the design
export const FAMILY_TINT: Record<ScentFamily, string> = {
  'Fresh & Citrus': '#aebcc0',
  'Woody & Spicy': '#c5ae88',
  'Oriental & Oud': '#dbc1aa',
  'Floral & Sweet': '#e1bab7',
}

export const codeLabel = (code: string): string => `S. ${code}`

// One note from each tier, e.g. "Bergamot · Pepper · Ambroxan"
export const notesSummary = (perfume: Perfume): string =>
  [perfume.notes.top[0], perfume.notes.heart[0], perfume.notes.base[0]].filter(Boolean).join(' · ')

export const stockLabel = (inStock: boolean): string => (inStock ? 'Available' : 'Restocking soon')
