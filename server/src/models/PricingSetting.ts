import { Schema, model } from 'mongoose';
import { PERFUME_LINES } from '../constants/perfume';

// One document holds the whole shop's prices and the current offer
const linePrices = Object.fromEntries(
  PERFUME_LINES.map((line) => [line, { type: Number, min: 0, max: 1_000_000, default: null }]),
);

const pricingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'pricing' },
    prices: linePrices,
    promo: {
      active: { type: Boolean, default: false },
      label: { type: String, trim: true, maxlength: 40, default: 'Special offer' },
      prices: linePrices,
      endsAt: { type: Date, default: null },
    },
  },
  { timestamps: true, versionKey: false },
);

export const PricingSetting = model('PricingSetting', pricingSchema);

