import { api } from '../services/api'

export const FAMILIES = ['Fresh & Citrus', 'Woody & Spicy', 'Oriental & Oud', 'Floral & Sweet'] as const
export const GENDERS = ['Men', 'Women', 'Unisex'] as const
export const OCCASIONS = ['Office & Daily', 'Date Night', 'Events & Party', 'Hot Weather'] as const
export const LINES = ['Gold', 'White', 'Standard'] as const

export type ScentFamily = (typeof FAMILIES)[number]
export type Gender = (typeof GENDERS)[number]
export type Occasion = (typeof OCCASIONS)[number]
export type PerfumeLine = (typeof LINES)[number]

export interface PerfumeNotes {
  top: string[]
  heart: string[]
  base: string[]
}

export const MAX_IMAGES = 4

export interface PerfumeImage {
  publicId: string
  url: string
}

export interface Perfume {
  _id: string
  code: string
  spectraName: string
  line: PerfumeLine
  inspiredBy: string
  gender: Gender
  family: ScentFamily
  occasion: Occasion[]
  notes: PerfumeNotes
  description: string
  // Photos from Cloudinary, the first is the cover. May be missing on older records.
  images?: PerfumeImage[]
  inStock: boolean
  featured: boolean
}

export const perfumeApi = {
  async list(): Promise<Perfume[]> {
    const { data } = await api.get<{ data: Perfume[] }>('/perfumes')
    return data.data
  },
  async get(code: string): Promise<Perfume> {
    const { data } = await api.get<{ data: Perfume }>(`/perfumes/${code}`)
    return data.data
  },
}
