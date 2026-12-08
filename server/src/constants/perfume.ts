// Single source of truth for catalog enums.
// Shared by the Mongoose models, the seed data and (later) request validation.

export const PERFUME_LINES = ['Gold', 'White', 'Standard'] as const;
export const GENDERS = ['Men', 'Women', 'Unisex'] as const;
export const FAMILIES = [
  'Fresh & Citrus',
  'Woody & Spicy',
  'Oriental & Oud',
  'Floral & Sweet',
] as const;
export const OCCASIONS = [
  'Office & Daily',
  'Date Night',
  'Events & Party',
  'Hot Weather',
] as const;

export type PerfumeLine = (typeof PERFUME_LINES)[number];
export type Gender = (typeof GENDERS)[number];
export type ScentFamily = (typeof FAMILIES)[number];
export type Occasion = (typeof OCCASIONS)[number];

export interface PerfumeNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface PerfumeSeedItem {
  code: string;
  spectraName: string;
  line: PerfumeLine;
  inspiredBy: string;
  gender: Gender;
  family: ScentFamily;
  occasion: Occasion[];
  notes: PerfumeNotes;
  description: string;
  inStock: boolean;
  featured?: boolean;
}
