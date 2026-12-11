import { PERFUME_LINES, type PerfumeLine } from '../constants/perfume';
import { ApiError } from './ApiError';

// A price per line in whole Kenyan shillings. null means "no price set yet" (the shop then says to ask).
export type LinePrices = Record<PerfumeLine, number | null>;

export interface PricingSettings {
  prices: LinePrices;
  promo: {
    active: boolean;
    label: string;
    prices: LinePrices;
    // Last moment the offer is valid. null = until the owner switches it off.
    endsAt: Date | null;
  };
}

export const DEFAULT_PRICING: PricingSettings = {
  prices: { Gold: 1200, White: 1000, Standard: null },
  promo: {
    active: true,
    label: 'Christmas offer',
    prices: { Gold: 1000, White: 900, Standard: null },
    // Through the end of 10 January 2027, Nairobi time
    endsAt: new Date('2027-01-10T23:59:59+03:00'),
  },
};

const MAX_PRICE = 1_000_000;

const parsePrice = (value: unknown, field: string): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > MAX_PRICE) {
    throw new ApiError(400, `${field} must be a whole number of shillings between 0 and ${MAX_PRICE}`);
  }
  return n;
};

const parseLinePrices = (raw: unknown, field: string): LinePrices => {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(
    PERFUME_LINES.map((line) => [line, parsePrice(source[line], `${field} for the ${line} line`)]),
  ) as LinePrices;
};

// "2026-12-31" means the end of that day in Nairobi (UTC+3), so the offer does not stop at breakfast
export const endOfDayNairobi = (value: unknown): Date | null => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, 'Offer end date must look like 2026-12-31');
  }
  const date = new Date(`${value}T23:59:59+03:00`);
  if (Number.isNaN(date.getTime())) throw new ApiError(400, 'Offer end date is not a real date');
  return date;
};

export const parsePricingInput = (body: unknown): PricingSettings => {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const promoIn = (input.promo && typeof input.promo === 'object' ? input.promo : {}) as Record<string, unknown>;

  const prices = parseLinePrices(input.prices, 'Price');
  const promoPrices = parseLinePrices(promoIn.prices, 'Offer price');
  const label = typeof promoIn.label === 'string' ? promoIn.label.trim().slice(0, 40) : '';

  for (const line of PERFUME_LINES) {
    const regular = prices[line];
    const offer = promoPrices[line];
    if (offer !== null && regular !== null && offer >= regular) {
      throw new ApiError(400, `The offer price for ${line} must be lower than its regular price`);
    }
    if (offer !== null && regular === null) {
      throw new ApiError(400, `Set a regular price for ${line} before giving it an offer price`);
    }
  }

  return {
    prices,
    promo: {
      active: promoIn.active === true,
      label: label || 'Special offer',
      prices: promoPrices,
      endsAt: endOfDayNairobi(promoIn.endsAt),
    },
  };
};

export interface PublicPricing {
  currency: 'KES';
  // For each line: what it normally costs and, while an offer runs, the lower price
  lines: Record<PerfumeLine, { price: number | null; salePrice: number | null }>;
  promo: { label: string; endsAt: Date | null } | null;
}

// What shoppers see: the offer only counts while it is switched on and has not ended
export const toPublicPricing = (settings: PricingSettings, now = new Date()): PublicPricing => {
  const running = settings.promo.active && (!settings.promo.endsAt || settings.promo.endsAt > now);
  const lines = Object.fromEntries(
    PERFUME_LINES.map((line) => {
      const price = settings.prices[line];
      const sale = running ? settings.promo.prices[line] : null;
      return [line, { price, salePrice: price !== null && sale !== null && sale < price ? sale : null }];
    }),
  ) as PublicPricing['lines'];
  const anySale = Object.values(lines).some((l) => l.salePrice !== null);
  return {
    currency: 'KES',
    lines,
    promo: running && anySale ? { label: settings.promo.label, endsAt: settings.promo.endsAt } : null,
  };
};

// "Amina Wanjiru" -> "Amina W." so comments are friendly without showing full names publicly
export const shortName = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Customer';
  const [first, ...rest] = parts;
  const initial = rest.length ? ` ${Array.from(rest[rest.length - 1])[0]!.toUpperCase()}.` : '';
  return `${first}${initial}`;
};
