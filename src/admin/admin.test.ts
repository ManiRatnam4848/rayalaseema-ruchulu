import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPhoto, friendlyError, makeDishId } from './adminApi';
import { checkSettings } from './DetailsTab';
import { checkHours } from './HoursTab';
import { checkDraft } from './MenuTab';
import { moveItem } from './SpecialsTab';

const draft = {
  id: 'x', category_id: 'biryanis', name: 'Gongura Chicken Biryani', subcategory: '', description: '',
  price: '14.99', variants: [{ label: 'Family Pack', price: '36.99' }], image_url: '', image_focus: null,
  spice_level: 'Medium' as const, dietary: 'Non-Veg' as const, is_vegetarian: false, origin_note: null,
  is_special: false, special_order: null, is_available: true, is_published: true, sort_order: 1,
};

test('dish editor accepts a good dish and rejects bad prices and unnamed sizes', () => {
  assert.deepEqual(checkDraft(draft), {});
  assert.ok(checkDraft({ ...draft, name: '  ' }).name);
  for (const price of ['', 'abc', '-1', '10000']) assert.ok(checkDraft({ ...draft, price }).price, `accepted ${price}`);
  assert.ok(checkDraft({ ...draft, variants: [{ label: '', price: '5' }] })['variant-0']);
  assert.ok(checkDraft({ ...draft, variants: [{ label: 'Large', price: '' }] })['variant-0']);
});

test('hours: closing must be after opening; closed days need no times', () => {
  const ok = { open: true, opens: '11:00', closes: '22:00' };
  const days = [ok, { open: false, opens: '', closes: '' }, ok, ok, ok, ok, ok];
  assert.deepEqual(checkHours(days), {});
  assert.ok(checkHours([{ open: true, opens: '22:00', closes: '11:00' }, ...days.slice(1)])[0]);
  assert.ok(checkHours([{ open: true, opens: '', closes: '22:00' }, ...days.slice(1)])[0]);
});

test('restaurant details: phone, email and https links are checked', () => {
  const s = {
    name: 'Rayalaseema Ruchulu', tagline: '', address: '14339 Eldorado Pkwy #160, Frisco, TX 75035', maps_url: 'https://maps.google.com/x',
    map_embed_query: '', phone: '(972) 704-3192', email: 'a@b.com', order_online_url: 'https://order.example',
    facebook_url: '', instagram_url: '', hours_summary: '',
  };
  assert.deepEqual(checkSettings(s), {});
  const bad = checkSettings({ ...s, phone: '704-3192', email: 'nope', order_online_url: 'http://insecure.example', name: '' });
  assert.deepEqual(Object.keys(bad).sort(), ['email', 'name', 'order_online_url', 'phone']);
});

test('photos must be JPG/PNG/WebP and at most 5 MB', () => {
  assert.equal(checkPhoto({ type: 'image/jpeg', size: 1_000_000 }), null);
  assert.ok(checkPhoto({ type: 'image/gif', size: 1000 }));
  assert.ok(checkPhoto({ type: 'image/png', size: 6 * 1024 * 1024 }));
});

test('specials can be moved up and down without falling off the ends', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 1, 1), ['a', 'c', 'b']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c']);
});

test('new dish ids are URL-safe and match the database rule', () => {
  const id = makeDishId('Gongura Chicken (Boneless) — Special!');
  assert.match(id, /^[a-z0-9-]+$/);
  assert.ok(id.startsWith('gongura-chicken-boneless-special-'));
  assert.notEqual(makeDishId('Same'), makeDishId('Same'));
});

test('database errors become plain sentences', () => {
  assert.match(friendlyError({ message: 'new row violates row-level security policy' }), /permission/);
  assert.match(friendlyError({ message: 'violates check constraint "menu_items_price_check"' }), /not allowed/);
  assert.match(friendlyError(new Error('Failed to fetch')), /internet/);
});
