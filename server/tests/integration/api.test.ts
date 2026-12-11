// Integration tests against a REAL MongoDB. They are skipped unless TEST_MONGO_URI is set, e.g.
//   TEST_MONGO_URI=mongodb://127.0.0.1:27017/minispectra_test npm test
// WARNING: the database in TEST_MONGO_URI is wiped at the start of the run. Use a throwaway one.
import '../setup';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
// setup.ts is imported first, so the env vars exist before src/config/env.ts loads
import app from '../../src/app';
import { connectDB } from '../../src/config/db';
import { PERFUME_CATALOG } from '../../src/data/perfumeCatalog';
import { Perfume } from '../../src/models/Perfume';

const uri = process.env.TEST_MONGO_URI;
const suite = uri ? describe : describe.skip;

suite('API (needs MongoDB)', () => {
  let server: Server;
  let base = '';
  let ownerToken = '';
  let adminToken = '';
  let customerToken = '';
  let leadId = '';
  let consultationId = '';
  const realFetch = globalThis.fetch;
  const destroyed: string[] = [];

  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = (await res.json()) as Record<string, any>;
    return { status: res.status, json };
  };

  before(async () => {
    // Never talk to the real Cloudinary from tests: record delete requests and answer "ok"
    globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
      if (String(input).startsWith('https://api.cloudinary.com/')) {
        destroyed.push(new URLSearchParams(String(init?.body)).get('public_id') ?? '');
        return new Response(JSON.stringify({ result: 'ok' }), { status: 200 });
      }
      return realFetch(input, init);
    }) as typeof fetch;
    await connectDB();
    await mongoose.connection.dropDatabase();
    await Perfume.syncIndexes();
    await mongoose.connection.collection('users').createIndex({ founder: 1 }, { unique: true, sparse: true });
    await Perfume.insertMany(PERFUME_CATALOG);
    await new Promise<void>((resolve) => { server = app.listen(0, () => resolve()); });
    base = `http://127.0.0.1:${(server.address() as { port: number }).port}/api`;
  });

  after(async () => {
    globalThis.fetch = realFetch;
    await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
    await mongoose.disconnect();
  });

  it('reports a connected database', async () => {
    const { json } = await call('GET', '/health');
    assert.equal(json.database, 'connected');
  });

  describe('first-run setup and accounts', () => {
    it('needs setup, creates the owner once, then closes', async () => {
      assert.equal((await call('GET', '/auth/setup-status')).json.needsSetup, true);
      const first = await call('POST', '/auth/setup', { name: 'Owner', email: 'owner@test.com', password: 'password123' });
      assert.equal(first.status, 201);
      assert.equal(first.json.user.role, 'owner');
      assert.equal(first.json.user.password, undefined);
      ownerToken = first.json.token;
      const second = await call('POST', '/auth/setup', { name: 'Eve', email: 'eve@test.com', password: 'password123' });
      assert.equal(second.status, 403);
      assert.equal((await call('GET', '/auth/setup-status')).json.needsSetup, false);
    });

    it('owner creates an admin, and the admin can log in', async () => {
      const created = await call('POST', '/users', { name: 'Admin', email: 'admin@test.com', password: 'password123' }, ownerToken);
      assert.equal(created.status, 201);
      assert.equal(created.json.data.role, 'admin');
      const login = await call('POST', '/auth/login', { email: 'ADMIN@test.com', password: 'password123' });
      assert.equal(login.status, 200);
      adminToken = login.json.token;
    });

    it('registers a customer, ignoring any role in the body', async () => {
      const res = await call('POST', '/auth/register', { name: 'Amina', email: 'amina@test.com', password: 'password123', role: 'owner' });
      assert.equal(res.status, 201);
      assert.equal(res.json.user.role, 'customer');
      customerToken = res.json.token;
      assert.equal((await call('POST', '/auth/register', { name: 'Dup', email: 'amina@test.com', password: 'password123' })).status, 409);
    });

    it('rejects wrong passwords with the same message as unknown emails', async () => {
      const wrong = await call('POST', '/auth/login', { email: 'amina@test.com', password: 'nope-nope' });
      const unknown = await call('POST', '/auth/login', { email: 'ghost@test.com', password: 'nope-nope' });
      assert.equal(wrong.status, 401);
      assert.equal(wrong.json.message, unknown.json.message);
    });
  });

  describe('role guards', () => {
    it('blocks customers from admin routes and admins from owner routes', async () => {
      assert.equal((await call('GET', '/leads', undefined, customerToken)).status, 403);
      assert.equal((await call('POST', '/perfumes', {}, customerToken)).status, 403);
      assert.equal((await call('GET', '/users', undefined, adminToken)).status, 403);
      assert.equal((await call('GET', '/customers', undefined, adminToken)).status, 200);
      assert.equal((await call('GET', '/users', undefined, ownerToken)).status, 200);
    });
  });

  describe('catalog', () => {
    it('lists, filters and finds perfumes by code', async () => {
      const all = await call('GET', '/perfumes');
      assert.equal(all.json.count, 18);
      const men = await call('GET', '/perfumes?gender=Men');
      assert.ok(men.json.data.every((p: any) => p.gender === 'Men'));
      const withUnisex = await call('GET', '/perfumes?gender=Men&includeUnisex=true');
      assert.ok(withUnisex.json.count > men.json.count);
      const one = await call('GET', `/perfumes/${all.json.data[0].code}`);
      assert.equal(one.json.data.code, all.json.data[0].code);
      assert.equal((await call('GET', '/perfumes/999')).status, 404);
      assert.equal((await call('GET', '/perfumes?search=oud')).status, 200);
    });

    it('admin creates, updates (merging notes) and deletes a perfume', async () => {
      const body = {
        code: '900', spectraName: 'Test Scent', line: 'Standard', inspiredBy: 'Brand - Name', gender: 'Unisex',
        family: 'Fresh & Citrus', occasion: ['Hot Weather'], description: 'A test.',
        notes: { top: ['Lemon'], heart: ['Mint'], base: ['Musk'] },
      };
      assert.equal((await call('POST', '/perfumes', body, adminToken)).status, 201);
      assert.equal((await call('POST', '/perfumes', body, adminToken)).status, 409);
      assert.equal((await call('POST', '/perfumes', { ...body, code: '12' }, adminToken)).status, 400);

      const upd = await call('PUT', '/perfumes/900', { notes: { top: ['Lime'] }, inStock: false }, adminToken);
      assert.equal(upd.status, 200);
      assert.deepEqual(upd.json.data.notes.top, ['Lime']);
      assert.deepEqual(upd.json.data.notes.heart, ['Mint']);
      assert.deepEqual(upd.json.data.notes.base, ['Musk']);
      assert.equal(upd.json.data.inStock, false);

      assert.equal((await call('DELETE', '/perfumes/900', undefined, adminToken)).status, 200);
      assert.equal((await call('GET', '/perfumes/900')).status, 404);
    });
  });

  describe('photos', () => {
    const photo = (id: string, cloud = 'testcloud') => ({ publicId: `spectraguide/perfumes/${id}`, url: `https://res.cloudinary.com/${cloud}/image/upload/v1/spectraguide/perfumes/${id}.jpg` });
    const body = {
      code: '910', spectraName: 'Photo Test', line: 'Standard', inspiredBy: 'Brand - X', gender: 'Unisex',
      family: 'Fresh & Citrus', occasion: ['Hot Weather'], description: 'Photo test.',
    };

    it('only admins can ask for an upload signature, and it is signed for our folder', async () => {
      assert.equal((await call('POST', '/uploads/sign')).status, 401);
      assert.equal((await call('POST', '/uploads/sign', {}, customerToken)).status, 403);
      const res = await call('POST', '/uploads/sign', {}, adminToken);
      assert.equal(res.status, 200);
      assert.equal(res.json.cloudName, 'testcloud');
      assert.equal(res.json.folder, 'spectraguide/perfumes');
      assert.match(res.json.signature, /^[0-9a-f]{40}$/);
      assert.equal(JSON.stringify(res.json).includes('abcd'), false); // the API secret is never returned
    });

    it('saves photos, rejects other sites and too many photos', async () => {
      assert.equal((await call('POST', '/perfumes', { ...body, images: [photo('a', 'other-cloud')] }, adminToken)).status, 400);
      assert.equal((await call('POST', '/perfumes', { ...body, images: [{ publicId: 'x', url: 'https://example.com/a.jpg' }] }, adminToken)).status, 400);
      assert.equal((await call('POST', '/perfumes', { ...body, images: 'nope' }, adminToken)).status, 400);
      assert.equal((await call('POST', '/perfumes', { ...body, images: ['a', 'b', 'c', 'd', 'e'].map((i) => photo(i)) }, adminToken)).status, 400);
      const ok = await call('POST', '/perfumes', { ...body, images: [photo('a'), photo('b')] }, adminToken);
      assert.equal(ok.status, 201);
      assert.equal(ok.json.data.images.length, 2);
      assert.equal((await call('GET', '/perfumes/910')).json.data.images[0].publicId, 'spectraguide/perfumes/a');
    });

    it('deletes removed photos from Cloudinary, and all of them when the scent is deleted', async () => {
      destroyed.length = 0;
      const upd = await call('PUT', '/perfumes/910', { images: [photo('b'), photo('c')] }, adminToken);
      assert.equal(upd.status, 200);
      await new Promise((r) => setTimeout(r, 200));
      assert.deepEqual(destroyed, ['spectraguide/perfumes/a']);
      // Editing other fields leaves the photos alone
      destroyed.length = 0;
      await call('PUT', '/perfumes/910', { inStock: false }, adminToken);
      assert.equal((await call('GET', '/perfumes/910')).json.data.images.length, 2);
      assert.deepEqual(destroyed, []);
      await call('DELETE', '/perfumes/910', undefined, adminToken);
      await new Promise((r) => setTimeout(r, 200));
      assert.deepEqual(destroyed.sort(), ['spectraguide/perfumes/b', 'spectraguide/perfumes/c']);
    });
  });

  describe('scent quiz', () => {
    it('validates answers and returns up to 3 in-stock matches', async () => {
      assert.equal((await call('POST', '/consultations', { family: 'x' })).status, 400);
      const res = await call('POST', '/consultations', { family: 'Woody & Spicy', gender: 'Men', occasion: 'Date Night' });
      assert.equal(res.status, 201);
      assert.ok(res.json.recommendations.length > 0 && res.json.recommendations.length <= 3);
      assert.ok(res.json.recommendations.every((p: any) => p.inStock));
      consultationId = res.json.inquiryId;
    });

    it('admin sees inquiries and popularity stats', async () => {
      assert.ok((await call('GET', '/consultations', undefined, adminToken)).json.count >= 1);
      assert.equal((await call('GET', '/consultations/popular', undefined, adminToken)).status, 200);
      assert.equal((await call('GET', '/consultations')).status, 401);
    });
  });

  describe('WhatsApp leads', () => {
    it('requires login, validates codes, records the lead and returns a wa.me link', async () => {
      assert.equal((await call('GET', '/contact')).json.whatsapp.requiresLogin, true);
      assert.equal(JSON.stringify((await call('GET', '/contact')).json).includes('254700000000'), false);
      assert.equal((await call('POST', '/chat/whatsapp', {})).status, 401);
      assert.equal((await call('POST', '/chat/whatsapp', { perfumeCodes: ['abc'] }, customerToken)).status, 400);
      assert.equal((await call('POST', '/chat/whatsapp', { perfumeCodes: ['999'] }, customerToken)).status, 400);
      const ok = await call('POST', '/chat/whatsapp', { perfumeCodes: ['108'], consultationId, note: 'Hi' }, customerToken);
      assert.equal(ok.status, 201);
      assert.ok(ok.json.url.startsWith('https://wa.me/254700000000?text='));
      leadId = ok.json.inquiryId;
    });

    it('admin lists leads, filters by status and updates status', async () => {
      const list = await call('GET', '/leads?status=new', undefined, adminToken);
      assert.equal(list.json.total, 1);
      assert.equal(list.json.data[0].customer.email, 'amina@test.com');
      assert.equal((await call('GET', '/leads?status=bogus', undefined, adminToken)).status, 400);
      assert.equal((await call('PATCH', `/leads/${leadId}`, { status: 'nope' }, adminToken)).status, 400);
      assert.equal((await call('PATCH', '/leads/not-an-id', { status: 'closed' }, adminToken)).status, 400);
      assert.equal((await call('PATCH', `/leads/${leadId}`, { status: 'contacted' }, customerToken)).status, 403);
      const upd = await call('PATCH', `/leads/${leadId}`, { status: 'contacted' }, adminToken);
      assert.equal(upd.json.data.status, 'contacted');
      assert.equal((await call('GET', '/leads?status=new', undefined, adminToken)).json.total, 0);
      assert.equal((await call('GET', '/leads?status=contacted', undefined, adminToken)).json.total, 1);
    });
  });

  describe('pricing', () => {
    it('serves the default prices and the Christmas offer to everyone', async () => {
      const res = await call('GET', '/pricing');
      assert.equal(res.status, 200);
      assert.deepEqual(res.json.lines.Gold, { price: 1200, salePrice: 1000 });
      assert.deepEqual(res.json.lines.White, { price: 1000, salePrice: 900 });
      assert.equal(res.json.promo.label, 'Christmas offer');
    });

    it('only staff can read the settings or change them', async () => {
      assert.equal((await call('GET', '/pricing/settings')).status, 401);
      assert.equal((await call('GET', '/pricing/settings', undefined, customerToken)).status, 403);
      assert.equal((await call('PUT', '/pricing', {}, customerToken)).status, 403);
      assert.equal((await call('GET', '/pricing/settings', undefined, adminToken)).status, 200);
    });

    it('rejects bad prices, then switching the offer off removes the sale prices', async () => {
      assert.equal((await call('PUT', '/pricing', { prices: { Gold: -1 } }, adminToken)).status, 400);
      assert.equal((await call('PUT', '/pricing', { prices: { Gold: 1000 }, promo: { active: true, prices: { Gold: 1000 } } }, adminToken)).status, 400);
      const saved = await call('PUT', '/pricing', {
        prices: { Gold: 1200, White: 1000 },
        promo: { active: false, label: 'Christmas offer', prices: { Gold: 1000, White: 900 } },
      }, adminToken);
      assert.equal(saved.status, 200);
      const res = await call('GET', '/pricing');
      assert.equal(res.json.promo, null);
      assert.deepEqual(res.json.lines.Gold, { price: 1200, salePrice: null });
      await call('PUT', '/pricing', {
        prices: { Gold: 1200, White: 1000 },
        promo: { active: true, label: 'Christmas offer', prices: { Gold: 1000, White: 900 } },
      }, adminToken);
      assert.deepEqual((await call('GET', '/pricing')).json.lines.White, { price: 1000, salePrice: 900 });
    });
  });

  describe('comments', () => {
    let commentId = '';

    it('anyone can read, only logged-in accounts can post', async () => {
      assert.equal((await call('GET', '/perfumes/108/comments')).json.total, 0);
      assert.equal((await call('POST', '/perfumes/108/comments', { text: 'Lovely scent' })).status, 401);
      assert.equal((await call('GET', '/perfumes/12/comments')).status, 400);
      assert.equal((await call('POST', '/perfumes/999/comments', { text: 'Lovely scent' }, customerToken)).status, 404);
    });

    it('validates the text and shows a short name', async () => {
      assert.equal((await call('POST', '/perfumes/108/comments', { text: ' ' }, customerToken)).status, 400);
      assert.equal((await call('POST', '/perfumes/108/comments', { text: 'x'.repeat(501) }, customerToken)).status, 400);
      const res = await call('POST', '/perfumes/108/comments', { text: '  Smells amazing, lasted all day  ' }, customerToken);
      assert.equal(res.status, 201);
      assert.equal(res.json.data.text, 'Smells amazing, lasted all day');
      assert.match(res.json.data.authorName, /^\S+( \S\.)?$/);
      assert.equal(res.json.data.email, undefined);
      commentId = res.json.data._id;
      const list = await call('GET', '/perfumes/108/comments');
      assert.equal(list.json.total, 1);
      assert.equal(list.json.data[0].email, undefined);
    });

    it('caps comments per person per scent', async () => {
      assert.equal((await call('POST', '/perfumes/108/comments', { text: 'Second one' }, customerToken)).status, 201);
      assert.equal((await call('POST', '/perfumes/108/comments', { text: 'Third one' }, customerToken)).status, 201);
      assert.equal((await call('POST', '/perfumes/108/comments', { text: 'Fourth one' }, customerToken)).status, 409);
    });

    it('authors delete their own, staff delete any, strangers cannot', async () => {
      assert.equal((await call('DELETE', `/comments/${commentId}`)).status, 401);
      assert.equal((await call('DELETE', '/comments/not-an-id', undefined, customerToken)).status, 400);
      assert.equal((await call('DELETE', `/comments/${commentId}`, undefined, adminToken)).status, 200);
      const mine = await call('GET', '/perfumes/108/comments');
      assert.equal(mine.json.total, 2);
      assert.equal((await call('GET', '/comments')).status, 401);
      assert.equal((await call('GET', '/comments', undefined, customerToken)).status, 403);
      const all = await call('GET', '/comments', undefined, adminToken);
      assert.equal(all.json.total, 2);
      assert.equal((await call('DELETE', `/comments/${mine.json.data[0]._id}`, undefined, customerToken)).status, 200);
    });

    it('comments disappear with their perfume and with their author', async () => {
      await call('POST', '/perfumes', { ...PERFUME_CATALOG[0], code: '911', images: [] }, adminToken);
      await call('POST', '/perfumes/911/comments', { text: 'Soon gone' }, customerToken);
      await call('DELETE', '/perfumes/911', undefined, adminToken);
      assert.equal((await call('GET', '/perfumes/911/comments')).json.total, 0);
    });
  });

  describe('passwords and account deletion', () => {
    it('a password change signs out older tokens and returns a fresh one', async () => {
      assert.equal((await call('PUT', '/auth/password', { currentPassword: 'wrong-wrong', newPassword: 'newpassword1' }, customerToken)).status, 400);
      await new Promise((r) => setTimeout(r, 1100)); // tokens are compared in whole seconds
      const res = await call('PUT', '/auth/password', { currentPassword: 'password123', newPassword: 'newpassword1' }, customerToken);
      assert.equal(res.status, 200);
      assert.equal((await call('GET', '/auth/me', undefined, customerToken)).status, 401);
      customerToken = res.json.token;
      assert.equal((await call('GET', '/auth/me', undefined, customerToken)).status, 200);
    });

    it('customers can delete their account and leads; the owner cannot', async () => {
      assert.equal((await call('DELETE', '/auth/me', { password: 'wrong-wrong' }, customerToken)).status, 400);
      assert.equal((await call('DELETE', '/auth/me', { password: 'password123' }, ownerToken)).status, 400);
      assert.equal((await call('DELETE', '/auth/me', { password: 'newpassword1' }, customerToken)).status, 200);
      assert.equal((await call('GET', '/leads', undefined, adminToken)).json.total, 0);
      assert.equal((await call('GET', '/comments', undefined, adminToken)).json.total, 0);
    });
  });
});
