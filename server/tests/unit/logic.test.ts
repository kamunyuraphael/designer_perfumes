import '../setup';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PERFUME_CATALOG } from '../../src/data/perfumeCatalog';
import { FAMILIES, GENDERS, OCCASIONS } from '../../src/constants/perfume';
import { rankPerfumes, scorePerfume, MAX_RECOMMENDATIONS } from '../../src/utils/scentMatcher';
import { buildWhatsAppMessage } from '../../src/utils/whatsappMessage';
import { safeEqual } from '../../src/utils/safeEqual';
import { escapeRegex, parseBool, parsePagination, pickEnum, requirePassword } from '../../src/utils/validators';
import { ApiError } from '../../src/utils/ApiError';
import { env } from '../../src/config/env';
import { Perfume } from '../../src/models/Perfume';
import { DEFAULT_PRICING, endOfDayNairobi, parsePricingInput, shortName, toPublicPricing } from '../../src/utils/pricing';
import { Comment } from '../../src/models/Comment';
import { MAX_IMAGES, isCloudinaryConfigured, isOwnImageUrl, signParams } from '../../src/utils/cloudinary';

const perfume = (over = {}) => ({
  family: 'Woody & Spicy' as const, gender: 'Men' as const, occasion: ['Date Night' as const],
  featured: false, inStock: true, ...over,
});
const answers = { family: 'Woody & Spicy' as const, gender: 'Men' as const, occasion: 'Date Night' as const };

describe('scent matcher', () => {
  it('scores family 3 + occasion 2 + exact gender 2', () => assert.equal(scorePerfume(perfume(), answers), 7));
  it('adds 0.5 for featured', () => assert.equal(scorePerfume(perfume({ featured: true }), answers), 7.5));
  it('gives unisex perfumes 1 gender point for a gendered answer', () =>
    assert.equal(scorePerfume(perfume({ gender: 'Unisex' }), answers), 6));
  it('excludes the opposite gender and out-of-stock perfumes', () => {
    assert.equal(scorePerfume(perfume({ gender: 'Women' }), answers), null);
    assert.equal(scorePerfume(perfume({ inStock: false }), answers), null);
  });
  it('treats "Unisex" answers as no preference', () =>
    assert.notEqual(scorePerfume(perfume({ gender: 'Women' }), { ...answers, gender: 'Unisex' }), null));
  it('returns the best matches first, capped at the maximum', () => {
    const list = [perfume({ family: 'Fresh & Citrus' }), perfume(), perfume({ featured: true }), perfume(), perfume()];
    const ranked = rankPerfumes(list, answers);
    assert.equal(ranked.length, MAX_RECOMMENDATIONS);
    assert.equal(ranked[0].featured, true);
  });
  it('gives every quiz combination three matches from the seed catalog', () => {
    const items = PERFUME_CATALOG.map((p) => ({ ...p, featured: Boolean(p.featured) }));
    for (const family of FAMILIES) for (const gender of GENDERS) for (const occasion of OCCASIONS) {
      assert.equal(rankPerfumes(items, { family, gender, occasion }).length, MAX_RECOMMENDATIONS, `${family}/${gender}/${occasion}`);
    }
  });
});

describe('seed catalog', () => {
  it('has unique 3-digit codes and descriptions within the 400 character limit', () => {
    const codes = PERFUME_CATALOG.map((p) => p.code);
    assert.equal(new Set(codes).size, codes.length);
    for (const p of PERFUME_CATALOG) {
      assert.match(p.code, /^\d{3}$/);
      assert.ok(p.description.length <= 400, p.code);
      assert.ok(p.occasion.length > 0, p.code);
    }
  });
});

describe('whatsapp message', () => {
  it('lists perfumes, quiz result and note', () => {
    const msg = buildWhatsAppMessage({
      name: 'Amina', perfumes: [{ code: '057', spectraName: 'X', inspiredBy: 'Y' }],
      answers: { family: 'A', gender: 'B', occasion: 'C' }, note: 'Hello',
    });
    assert.match(msg, /I'm Amina/);
    assert.match(msg, /- 057 X \(Y\)/);
    assert.match(msg, /A, B, C/);
    assert.match(msg, /Hello/);
  });
  it('falls back to a generic question when there is nothing else', () =>
    assert.match(buildWhatsAppMessage({ name: 'A', perfumes: [] }), /help me choose/));
});

describe('validators', () => {
  it('safeEqual compares strings and rejects non-strings', () => {
    assert.equal(safeEqual('abc', 'abc'), true);
    assert.equal(safeEqual('abc', 'abd'), false);
    assert.equal(safeEqual(undefined as never, 'abc'), false);
  });
  it('pickEnum accepts, ignores empty and rejects unknown values', () => {
    assert.equal(pickEnum('Men', GENDERS, 'gender'), 'Men');
    assert.equal(pickEnum(undefined, GENDERS, 'gender'), undefined);
    assert.throws(() => pickEnum('Alien', GENDERS, 'gender'), ApiError);
    assert.throws(() => pickEnum(['Men'], GENDERS, 'gender'), ApiError);
  });
  it('requirePassword enforces 8 characters and 72 bytes', () => {
    assert.throws(() => requirePassword('short'), ApiError);
    assert.throws(() => requirePassword('x'.repeat(73)), ApiError);
    assert.equal(requirePassword('longenough'), 'longenough');
  });
  it('parseBool, escapeRegex and parsePagination', () => {
    assert.equal(parseBool('true'), true);
    assert.equal(parseBool('yes'), undefined);
    assert.equal(escapeRegex('a.b*c'), 'a\\.b\\*c');
    assert.deepEqual(parsePagination({ page: '3', limit: '10' }), { limit: 10, page: 3, skip: 20 });
    assert.equal(parsePagination({ limit: '9999' }).limit, 100);
    assert.equal(parsePagination({ page: '-4' }).page, 1);
  });
});

describe('cloudinary', () => {
  it('signs parameters exactly like the Cloudinary documentation example', () => {
    // Example from https://cloudinary.com/documentation/authentication_signatures (secret "abcd")
    const signature = signParams(
      { timestamp: 1315060510, public_id: 'sample_image', eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop' },
      'abcd',
    );
    assert.equal(signature, 'bfd09f95f331f558cbd1320e67aa8d488770583e');
  });

  it('reads the account from CLOUDINARY_URL', () => {
    assert.deepEqual(
      { cloudName: env.cloudinary.cloudName, apiKey: env.cloudinary.apiKey, apiSecret: env.cloudinary.apiSecret },
      { cloudName: 'testcloud', apiKey: '123456', apiSecret: 'abcd' },
    );
    assert.equal(isCloudinaryConfigured(), true);
  });

  it('only accepts photo URLs from our own account', () => {
    assert.equal(isOwnImageUrl('https://res.cloudinary.com/testcloud/image/upload/v1/a.jpg'), true);
    assert.equal(isOwnImageUrl('https://res.cloudinary.com/someone-else/image/upload/v1/a.jpg'), false);
    assert.equal(isOwnImageUrl('https://evil.example/res.cloudinary.com/testcloud/a.jpg'), false);
    assert.equal(isOwnImageUrl('http://res.cloudinary.com/testcloud/a.jpg'), false);
  });

  it('validates photos on the perfume model', () => {
    const base = {
      code: '999', spectraName: 'T', line: 'Standard', inspiredBy: 'X', gender: 'Unisex', family: 'Fresh & Citrus',
      occasion: ['Date Night'], description: 'd',
    };
    const photo = (n: number) => ({ publicId: `p${n}`, url: `https://res.cloudinary.com/testcloud/image/upload/v1/p${n}.jpg` });
    assert.equal(new Perfume({ ...base }).validateSync(), undefined);
    assert.equal(new Perfume({ ...base, images: [photo(1), photo(2)] }).validateSync(), undefined);
    assert.ok(new Perfume({ ...base, images: Array.from({ length: MAX_IMAGES + 1 }, (_, i) => photo(i)) }).validateSync());
    assert.ok(new Perfume({ ...base, images: [{ publicId: 'x', url: 'https://example.com/a.jpg' }] }).validateSync());
    assert.deepEqual(new Perfume({ ...base }).images.length, 0);
  });
});

describe('pricing', () => {
  const christmas = new Date('2026-12-10T12:00:00Z');

  it('ships with the agreed prices and Christmas offer', () => {
    const p = toPublicPricing(DEFAULT_PRICING, christmas);
    assert.deepEqual(p.lines.Gold, { price: 1200, salePrice: 1000 });
    assert.deepEqual(p.lines.White, { price: 1000, salePrice: 900 });
    assert.deepEqual(p.lines.Standard, { price: null, salePrice: null });
    assert.equal(p.promo?.label, 'Christmas offer');
    assert.equal(p.promo?.endsAt?.toISOString(), '2027-01-10T20:59:59.000Z');
    assert.equal(toPublicPricing(DEFAULT_PRICING, new Date('2027-01-11T00:00:00+03:00')).promo, null);
    assert.equal(p.currency, 'KES');
  });

  it('hides the offer when it is switched off or has ended', () => {
    const off = { ...DEFAULT_PRICING, promo: { ...DEFAULT_PRICING.promo, active: false } };
    assert.equal(toPublicPricing(off, christmas).promo, null);
    assert.equal(toPublicPricing(off, christmas).lines.Gold.salePrice, null);
    const ended = { ...DEFAULT_PRICING, promo: { ...DEFAULT_PRICING.promo, endsAt: endOfDayNairobi('2026-12-09') } };
    assert.equal(toPublicPricing(ended, christmas).promo, null);
    const lastDay = { ...DEFAULT_PRICING, promo: { ...DEFAULT_PRICING.promo, endsAt: endOfDayNairobi('2026-12-10') } };
    assert.ok(toPublicPricing(lastDay, new Date('2026-12-10T21:00:00Z')).promo === null, 'ended at midnight Nairobi');
    assert.ok(toPublicPricing(lastDay, new Date('2026-12-10T20:00:00Z')).promo !== null, 'still valid at 23:00 Nairobi');
  });

  it('ignores an offer price that is not lower', () => {
    const odd = { ...DEFAULT_PRICING, promo: { ...DEFAULT_PRICING.promo, prices: { Gold: 1500, White: 900, Standard: null } } };
    assert.equal(toPublicPricing(odd, christmas).lines.Gold.salePrice, null);
  });

  it('validates the editor input', () => {
    const ok = parsePricingInput({
      prices: { Gold: '1200', White: 1000, Standard: '' },
      promo: { active: true, label: ' Christmas offer ', prices: { Gold: 1000, White: 900 }, endsAt: '2026-12-31' },
    });
    assert.equal(ok.prices.Gold, 1200);
    assert.equal(ok.prices.Standard, null);
    assert.equal(ok.promo.label, 'Christmas offer');
    assert.equal(ok.promo.endsAt?.toISOString(), '2026-12-31T20:59:59.000Z');
    assert.throws(() => parsePricingInput({ prices: { Gold: -5 } }), ApiError);
    assert.throws(() => parsePricingInput({ prices: { Gold: 12.5 } }), ApiError);
    assert.throws(() => parsePricingInput({ prices: { Gold: 'abc' } }), ApiError);
    assert.throws(() => parsePricingInput({ prices: { Gold: 1000 }, promo: { prices: { Gold: 1000 } } }), ApiError);
    assert.throws(() => parsePricingInput({ prices: { Gold: 1000 }, promo: { endsAt: '31/12/2026' } }), ApiError);
    assert.throws(() => parsePricingInput({ promo: { prices: { Gold: 900 } } }), ApiError);
  });
});

describe('comments', () => {
  it('shows first name and last initial only', () => {
    assert.equal(shortName('Amina Wanjiru'), 'Amina W.');
    assert.equal(shortName('  Raphael Kamau Kamunyu '), 'Raphael K.');
    assert.equal(shortName('Wanjiku'), 'Wanjiku');
    assert.equal(shortName('   '), 'Customer');
  });

  it('validates the comment model', () => {
    const base = { perfumeCode: '108', author: new Comment().id, authorName: 'Amina W.', text: 'Lovely and long lasting' };
    assert.equal(new Comment(base).validateSync(), undefined);
    assert.ok(new Comment({ ...base, text: 'x' }).validateSync());
    assert.ok(new Comment({ ...base, text: 'x'.repeat(501) }).validateSync());
    assert.ok(new Comment({ ...base, perfumeCode: '12' }).validateSync());
  });
});
