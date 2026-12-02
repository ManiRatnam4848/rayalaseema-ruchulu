import test from 'node:test';
import assert from 'node:assert/strict';
import { filterMenuItemsWithCriteria } from '../utils/menuLogic';
import {
  buildBuiltInSiteData,
  buildHoursTable,
  formatClock,
  getTodayHoursLabel,
  itemsInCategory,
  mapLiveRows,
  phoneToHref,
  upcomingClosures,
  type LiveRows,
} from './siteData';

const builtIn = buildBuiltInSiteData();

function liveRows(overrides: Partial<LiveRows> = {}): LiveRows {
  return {
    categories: [
      { id: 'rayalaseema-specials', label: 'RAYALASEEMA SPECIALS', short_label: 'Rayalaseema Specials', sort_order: 1 },
      { id: 'biryanis', label: 'BIRYANIS', short_label: 'Biryanis', sort_order: 2 },
    ],
    menuItems: [
      {
        id: 'fry-piece-biryani', category_id: 'biryanis', name: 'Fry Piece Biryani', subcategory: 'Chicken',
        description: 'Crisp fry pieces over dum rice.', price: '14.99', variants: [{ label: 'Mutton', price: '16.99' }],
        image_url: '/x.jpg', image_focus: null, spice_level: 'Rayalaseema Fiery', dietary: 'Non-Veg',
        is_vegetarian: false, origin_note: null, is_special: true, special_order: 2, is_available: true, sort_order: 1,
      },
      {
        id: 'ragi-natukodi', category_id: 'rayalaseema-specials', name: 'Ragi Sangati with Natukodi', subcategory: 'Heritage',
        description: 'Millet balls with country chicken.', price: 17.99, variants: [],
        image_url: '/y.jpg', image_focus: 'object-center', spice_level: null, dietary: null,
        is_vegetarian: null, origin_note: 'Kurnool', is_special: true, special_order: 1, is_available: false, sort_order: 2,
      },
    ],
    settings: {
      name: 'Rayalaseema Ruchulu', tagline: 'Authentic Telugu Cuisine', address: '14339 Eldorado Pkwy #160, Frisco, TX 75035',
      maps_url: 'https://maps.example', map_embed_query: '', phone: '(972) 704-3192', email: 'hi@example.com',
      order_online_url: 'https://order.example', facebook_url: '', instagram_url: '', hours_summary: 'Daily',
    },
    hours: [
      { weekday: 0, opens_at: '08:00:00', closes_at: '22:00:00' },
      { weekday: 1, opens_at: null, closes_at: null },
      { weekday: 2, opens_at: '11:00:00', closes_at: '22:00:00' },
    ],
    closures: [{ closure_date: '2026-12-25', note: 'Christmas Day' }],
    ...overrides,
  };
}

test('mapLiveRows turns database rows into site data', () => {
  const data = mapLiveRows(liveRows());
  assert.equal(data.source, 'live');
  assert.equal(data.menuItems.length, 2);
  const fry = data.menuItems.find((m) => m.id === 'fry-piece-biryani');
  assert.equal(fry?.price, 14.99);
  assert.deepEqual(fry?.variants, [{ label: 'Mutton', price: 16.99 }]);
  assert.equal(fry?.categoryLabel, 'Biryanis');
  // wheel follows special_order, not table order
  assert.deepEqual(data.wheelCards.map((c) => c.menuItemId), ['ragi-natukodi', 'fry-piece-biryani']);
  assert.equal(data.menuItems.find((m) => m.id === 'ragi-natukodi')?.isAvailable, false);
  assert.equal(data.info.phoneHref, 'tel:+19727043192');
  assert.equal(data.info.mapEmbedQuery, '14339 Eldorado Pkwy #160, Frisco, TX 75035', 'falls back to the address');
  assert.deepEqual(data.weeklyHours[2], { opens: '11:00', closes: '22:00' });
  assert.equal(data.weeklyHours[1], null);
  assert.equal(data.weeklyHours[5], null, 'missing days count as closed');
});

test('mapLiveRows refuses broken or empty data so the built-in menu stays', () => {
  assert.throws(() => mapLiveRows(liveRows({ menuItems: [] })), /empty/);
  assert.throws(() => mapLiveRows(liveRows({ menuItems: [{ id: 'x', name: 'No price' }] })));
  const badPrice = liveRows();
  (badPrice.menuItems[0] as Record<string, unknown>).price = -5;
  assert.throws(() => mapLiveRows(badPrice));
  assert.throws(() => mapLiveRows(liveRows({ settings: null })));
});

test('the built-in data has the full menu and 15 specials', () => {
  assert.equal(builtIn.source, 'built-in');
  assert.equal(builtIn.wheelCards.length, 15);
  assert.equal(builtIn.menuItems.filter((m) => m.isSpecial).length, 15);
});

test('the Rayalaseema Specials category shows all 15 specials, wherever they are filed', () => {
  assert.equal(itemsInCategory(builtIn.menuItems, 'rayalaseema-specials').length, 15);
  const filtered = filterMenuItemsWithCriteria(builtIn.menuItems, {
    query: '', category: 'rayalaseema-specials', vegetarianOnly: false, nonVegOnly: false, chefSignatureOnly: false, heat: 'any',
  });
  assert.equal(filtered.length, 15);
  // specials filed under Biryanis still show under Biryanis too
  const biryanis = itemsInCategory(builtIn.menuItems, 'biryanis');
  assert.ok(biryanis.some((m) => m.isSpecial));
});

test('hours table groups days and lists Monday first', () => {
  const table = buildHoursTable(builtIn.weeklyHours);
  assert.deepEqual(table, [
    { days: 'Monday', hours: 'Closed' },
    { days: 'Tue – Thu', hours: '11:00 AM – 10:00 PM' },
    { days: 'Friday', hours: '11:00 AM – 10:30 PM' },
    { days: 'Saturday', hours: '8:00 AM – 10:30 PM' },
    { days: 'Sunday', hours: '8:00 AM – 10:00 PM' },
  ]);
});

test('today label uses Frisco time, Monday closures and holiday closures', () => {
  const data = { weeklyHours: builtIn.weeklyHours, closures: [{ date: '2026-12-25', note: 'Christmas Day' }] };
  assert.equal(getTodayHoursLabel(data, new Date('2026-12-07T18:00:00Z')), 'Closed today (Monday)');
  assert.equal(getTodayHoursLabel(data, new Date('2026-12-05T18:00:00Z')), 'Open today 8 AM – 10:30 PM');
  // 9 PM Monday in Frisco is already Tuesday in UTC
  assert.equal(getTodayHoursLabel(data, new Date('2026-12-08T03:00:00Z')), 'Closed today (Monday)');
  // Christmas is a Friday in 2026, normally open
  assert.equal(getTodayHoursLabel(data, new Date('2026-12-25T18:00:00Z')), 'Closed today (Christmas Day)');
});

test('upcoming closures skip past dates and sort soonest first', () => {
  const closures = [
    { date: '2027-01-01', note: 'New Year' },
    { date: '2026-11-26', note: 'Thanksgiving' },
    { date: '2026-12-25', note: 'Christmas' },
  ];
  assert.deepEqual(
    upcomingClosures(closures, new Date('2026-12-02T18:00:00Z')).map((c) => c.note),
    ['Christmas', 'New Year']
  );
});

test('small formatters', () => {
  assert.equal(formatClock('08:00'), '8:00 AM');
  assert.equal(formatClock('22:30'), '10:30 PM');
  assert.equal(formatClock('12:00', true), '12 PM');
  assert.equal(formatClock('00:00'), '12:00 AM');
  assert.equal(phoneToHref('(972) 704-3192'), 'tel:+19727043192');
  assert.equal(phoneToHref('+1 972 704 3192'), 'tel:+19727043192');
});
