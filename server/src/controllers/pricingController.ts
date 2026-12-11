import type { RequestHandler } from 'express';
import { PricingSetting } from '../models/PricingSetting';
import { DEFAULT_PRICING, parsePricingInput, toPublicPricing, type PricingSettings } from '../utils/pricing';

// The first read creates the document with the default prices, so a fresh install already has them
const load = async (): Promise<PricingSettings> => {
  const doc = await PricingSetting.findOneAndUpdate(
    { key: 'pricing' },
    { $setOnInsert: { key: 'pricing', ...DEFAULT_PRICING } },
    { upsert: true, new: true },
  ).lean();
  return { prices: doc.prices as PricingSettings['prices'], promo: doc.promo as PricingSettings['promo'] };
};

// Public: prices as shoppers should see them right now
export const getPricing: RequestHandler = async (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.json({ success: true, ...toPublicPricing(await load()) });
};

// Staff: the raw settings for the editor
export const getPricingSettings: RequestHandler = async (_req, res) => {
  res.json({ success: true, data: await load() });
};

export const updatePricing: RequestHandler = async (req, res) => {
  const settings = parsePricingInput(req.body);
  await PricingSetting.findOneAndUpdate({ key: 'pricing' }, { $set: settings }, { upsert: true });
  res.json({ success: true, data: settings, current: toPublicPricing(settings) });
};
