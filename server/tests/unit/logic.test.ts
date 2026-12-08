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
