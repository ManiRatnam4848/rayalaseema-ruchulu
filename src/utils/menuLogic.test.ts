import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  calculateCartSummary,
  computeWheelCardTransform,
  filterMenuItems,
  filterMenuItemsWithCriteria,
  findRelatedDishes,
  formatUsd,
  removeCartItem,
  splitHighlightMatches,
  updateCartQuantity,
  validateCateringInquiry,
} from './menuLogic';
import { CATEGORIES, MENU_ITEMS, WHEEL_CARDS } from '../data/menuData';
import type { MenuItem } from '../types/menu';

const sampleMenu: MenuItem[] = [
  {
    id: 'ragi-sangati-natukodi',
    name: 'Ragi Sangati with Natukodi',
    category: 'rayalaseema-specials',
    categoryLabel: 'Rayalaseema Specials',
    subcategory: 'Heritage Plates',
    description: 'Steamed finger-millet balls with fiery country chicken curry.',
    price: 17.99,
    image: '/src/assets/images/ragi_sangati_natukodi_1796066798971.jpg',
    isVegetarian: false,
    spiceLevel: 'Rayalaseema Fiery',
  },
  {
    id: 'gongura-goat-dum',
    name: 'Gongura Goat Dum Biryani',
    category: 'non-vegetarian',
    categoryLabel: 'Non-Vegetarian',
    subcategory: 'Goat',
    description: 'Tender goat and aged basmati layered with tangy sorrel leaves.',
    price: 18.99,
    variants: [
      { label: 'Regular', price: 18.99 },
      { label: 'Family Pack', price: 42.99 },
      { label: 'Biryani Bucket', price: 82.99 },
    ],
    image: '/src/assets/images/mutton_pulav_biryani_1796066799698.jpg',
    isVegetarian: false,
  },
  {
    id: 'cheese-dosa',
    name: 'Cheese Dosa',
    category: 'kids-specials',
    categoryLabel: 'Kids Specials',
    subcategory: 'Kids Specials',
    description: 'Mild crispy crepe melted with cheddar cheese.',
    price: 6.99,
    image: '/src/assets/images/ghee_karam_dosa_1796066800150.jpg',
    isVegetarian: true,
    spiceLevel: 'Mild',
  },
];

test('formatUsd formats currency cleanly with two decimal places', () => {
  assert.equal(formatUsd(17.99), '$17.99');
  assert.equal(formatUsd(6), '$6.00');
});

test('cart state transitions handle variants, steppers, removal, and subtotal', () => {
  let cart = addItemToCart([], sampleMenu[0]);
  cart = addItemToCart(cart, sampleMenu[1], { label: 'Family Pack', price: 42.99 });
  cart = addItemToCart(cart, sampleMenu[1], { label: 'Family Pack', price: 42.99 });
  cart = addItemToCart(cart, sampleMenu[1], { label: 'Regular', price: 18.99 });

  assert.equal(cart.length, 3);
  const summary = calculateCartSummary(cart);
  assert.equal(summary.itemCount, 4);
  assert.equal(summary.subtotal, 122.96);

  cart = updateCartQuantity(cart, 'ragi-sangati-natukodi', -1);
  assert.equal(cart.length, 2);

  cart = removeCartItem(cart, 'gongura-goat-dum::Regular');
  assert.equal(cart.length, 1);
  assert.equal(calculateCartSummary(cart).subtotal, 85.98);
});

test('filterMenuItems filters by search query and category', () => {
  assert.equal(filterMenuItems(sampleMenu, 'gongura').length, 1);
  assert.equal(filterMenuItems(sampleMenu, '', 'kids-specials').length, 1);
  assert.equal(filterMenuItems(sampleMenu, 'nonexistent').length, 0);
});

test('filterMenuItemsWithCriteria combines search, diet and category filters', () => {
  const gongMatches = filterMenuItemsWithCriteria(MENU_ITEMS, {
    query: 'gong',
    category: 'all',
    diet: 'all',
  });
  assert.ok(gongMatches.length >= 4);
  assert.ok(gongMatches.every((item) => /gong/i.test(`${item.name} ${item.description}`)));

  const vegGong = filterMenuItemsWithCriteria(MENU_ITEMS, {
    query: 'gong',
    category: 'all',
    diet: 'veg',
  });
  assert.ok(vegGong.length >= 1);
  assert.ok(vegGong.every((item) => item.isVegetarian === true));

  const nonVegBreakfast = filterMenuItemsWithCriteria(MENU_ITEMS, {
    query: '',
    category: 'breakfast',
    diet: 'nonveg',
  });
  assert.ok(nonVegBreakfast.length >= 4);
  assert.ok(nonVegBreakfast.every((item) => item.isVegetarian === false));
});

test('findRelatedDishes returns up to 6 non-matching related dishes ranked by similarity', () => {
  const query = 'gong';
  const matches = filterMenuItemsWithCriteria(MENU_ITEMS, {
    query,
    category: 'all',
    diet: 'all',
  });
  const related = findRelatedDishes(MENU_ITEMS, matches, query, 6);

  assert.equal(related.length, 6);
  const matchedIds = new Set(matches.map((m) => m.id));
  for (const item of related) {
    assert.ok(!matchedIds.has(item.id), `Related item ${item.id} should not overlap matched items`);
    assert.ok(
      !`${item.name} ${item.description} ${item.categoryLabel} ${item.subcategory}`
        .toLowerCase()
        .includes(query),
      `Related item ${item.name} should not match query "${query}"`
    );
  }
});

test('splitHighlightMatches splits case-insensitive partial query matches cleanly', () => {
  const parts = splitHighlightMatches('Gongura Goat Dum Biryani', 'gong');
  assert.deepEqual(parts, [
    { text: 'Gong', isMatch: true },
    { text: 'ura Goat Dum Biryani', isMatch: false },
  ]);
});

test('validateCateringInquiry rejects incomplete input and accepts valid inquiries', () => {
  const invalid = validateCateringInquiry({
    name: 'A',
    contact: 'invalid',
    eventDate: '',
    guestCount: '5',
    preference: 'Mixed (Veg & Non-Veg)',
    notes: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.contact);
  assert.ok(invalid.errors.eventDate);
  assert.ok(invalid.errors.guestCount);

  const valid = validateCateringInquiry({
    name: 'Srinivas Reddy',
    contact: 'srinivas@example.com',
    eventDate: '2026-12-20',
    guestCount: '45',
    preference: 'Non-Veg Royal Spread',
    notes: 'Outdoor wedding reception',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('computeWheelCardTransform keeps all arch cards uniform without hover pop or dimming', () => {
  const topCard = computeWheelCardTransform(0, 15, 0, null, 1, 620);
  const sideCard = computeWheelCardTransform(2, 15, 0, null, 1, 620);
  assert.equal(Math.round(topCard.x), 0);
  assert.equal(Math.round(topCard.y), 0);
  assert.equal(topCard.isVisible, true);
  assert.equal(topCard.z, 0);
  assert.equal(topCard.scale, 1);
  assert.equal(topCard.zIndex, 10);
  assert.equal(sideCard.z, 0);
  assert.equal(sideCard.scale, 1);
  assert.equal(sideCard.zIndex, 10);

  // Passing an index keeps geometry identical (no hover pop or dimming)
  const sameCard = computeWheelCardTransform(0, 15, 0, 0, 1, 620);
  assert.equal(sameCard.z, 0);
  assert.equal(sameCard.scale, 1);
  assert.equal(sameCard.zIndex, 10);
  assert.equal(sameCard.opacity, topCard.opacity);
});

test('menuData provides 15 unique Rayalaseema special wheel dishes, category counts, and isVegetarian flags', () => {
  assert.equal(WHEEL_CARDS.length, 15);
  const menuIds = new Set(MENU_ITEMS.map((item) => item.id));
  const seenNames = new Set<string>();
  for (const card of WHEEL_CARDS) {
    assert.ok(menuIds.has(card.menuItemId), `Missing menu item ${card.menuItemId}`);
    assert.equal(
      card.categoryLabel,
      'Rayalaseema Special',
      `Expected Rayalaseema Special label on ${card.name}`
    );
    assert.ok(!seenNames.has(card.name), `Duplicate wheel dish ${card.name}`);
    seenNames.add(card.name);
  }

  const expectedCounts: Record<string, number> = {
    'rayalaseema-specials': 10,
    breakfast: 17,
    appetizers: 29,
    entrees: 22,
    biryanis: 16,
    'non-vegetarian': 13,
    'kids-specials': 4,
  };
  for (const cat of CATEGORIES) {
    const count = MENU_ITEMS.filter((item) => item.category === cat.id).length;
    assert.equal(count, expectedCounts[cat.id]);
  }

  // Every decided dish has boolean isVegetarian
  const decidedCount = MENU_ITEMS.filter((item) => typeof item.isVegetarian === 'boolean').length;
  assert.ok(decidedCount >= MENU_ITEMS.length - 2);
});

test('Veg / Non-Veg split covers every dish; dishes offered both ways count for both', () => {
  const all = (diet: 'all' | 'veg' | 'nonveg') =>
    filterMenuItemsWithCriteria(MENU_ITEMS, { query: '', category: 'all', diet }).map((i) => i.id);
  const veg = new Set(all('veg'));
  const nonVeg = new Set(all('nonveg'));
  for (const id of all('all')) assert.ok(veg.has(id) || nonVeg.has(id), `${id} is in neither Veg nor Non-Veg`);
  const both = [...veg].filter((id) => nonVeg.has(id));
  assert.ok(both.includes('kids-biryani'), 'Kids Biryani (Veg / Non-Veg) should be in both');
  assert.ok(both.includes('bir-pachi-mirchi-pulav'), 'Pachi Mirchi Pulav (Paneer / Chicken) should be in both');
  assert.ok(!nonVeg.has('ent-dal-tadka'));
  assert.ok(!veg.has('ent-butter-chicken'));
});
