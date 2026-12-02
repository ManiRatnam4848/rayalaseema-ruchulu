import type {
  CartItem,
  CartSummary,
  CategoryId,
  CateringInquiryForm,
  CateringValidationResult,
  MenuFilterCriteria,
  MenuItem,
} from '../types/menu';

const TAX_RATE = 0.0825;

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function buildCartKey(itemId: string, variantLabel?: string): string {
  return variantLabel ? `${itemId}::${variantLabel}` : itemId;
}

export function addItemToCart(
  cart: CartItem[],
  item: Pick<MenuItem, 'id' | 'name' | 'price' | 'image'>,
  variant?: { label: string; price: number }
): CartItem[] {
  const unitPrice = variant ? variant.price : item.price;
  const variantLabel = variant?.label;
  const cartKey = buildCartKey(item.id, variantLabel);
  const existing = cart.find((entry) => entry.cartKey === cartKey);

  if (existing) {
    return cart.map((entry) =>
      entry.cartKey === cartKey ? { ...entry, quantity: entry.quantity + 1 } : entry
    );
  }

  return [
    ...cart,
    {
      cartKey,
      itemId: item.id,
      name: item.name,
      variantLabel,
      unitPrice,
      quantity: 1,
      image: item.image,
    },
  ];
}

export function updateCartQuantity(cart: CartItem[], cartKey: string, delta: number): CartItem[] {
  return cart
    .map((entry) =>
      entry.cartKey === cartKey ? { ...entry, quantity: entry.quantity + delta } : entry
    )
    .filter((entry) => entry.quantity > 0);
}

export function removeCartItem(cart: CartItem[], cartKey: string): CartItem[] {
  return cart.filter((entry) => entry.cartKey !== cartKey);
}

export function calculateCartSummary(cart: CartItem[]): CartSummary {
  const itemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = Number(
    cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0).toFixed(2)
  );
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));

  return {
    items: cart,
    itemCount,
    subtotal,
    tax,
    total,
  };
}

export function matchesMenuSearchQuery(item: MenuItem, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  return (
    item.name.toLowerCase().includes(trimmed) ||
    item.description.toLowerCase().includes(trimmed) ||
    item.categoryLabel.toLowerCase().includes(trimmed) ||
    item.subcategory.toLowerCase().includes(trimmed) ||
    item.category.replace(/-/g, ' ').toLowerCase().includes(trimmed)
  );
}

export function filterMenuItems(
  items: MenuItem[],
  query: string,
  categoryFilter?: CategoryId | 'all'
): MenuItem[] {
  return items.filter((item) => {
    if (categoryFilter && categoryFilter !== 'all' && item.category !== categoryFilter) {
      return false;
    }
    return matchesMenuSearchQuery(item, query);
  });
}

export function filterMenuItemsWithCriteria(
  items: MenuItem[],
  criteria: MenuFilterCriteria
): MenuItem[] {
  return items.filter((item) => {
    if (criteria.category !== 'all') {
      const inCategory =
        item.category === criteria.category ||
        (criteria.category === 'rayalaseema-specials' && item.isSpecial === true);
      if (!inCategory) return false;
    }

    if (criteria.vegetarianOnly) {
      const hasVegVariant =
        item.isVegetarian === undefined &&
        Boolean(item.variants?.some((v) => /\b(veg|paneer)\b/i.test(v.label)));
      if (item.isVegetarian !== true && !hasVegVariant) {
        return false;
      }
    }

    if (criteria.nonVegOnly) {
      const hasNonVegVariant =
        item.isVegetarian === undefined &&
        Boolean(item.variants?.some((v) => /\b(chicken|mutton|goat|non-veg)\b/i.test(v.label)));
      if (item.isVegetarian !== false && !hasNonVegVariant) {
        return false;
      }
    }

    if (criteria.chefSignatureOnly) {
      const isSignature = item.spiceLevel === 'Chef Signature' || Boolean(item.originNote);
      if (!isSignature) {
        return false;
      }
    }

    if (criteria.heat !== 'any') {
      if (criteria.heat === 'mild' && item.spiceLevel !== 'Mild') return false;
      if (criteria.heat === 'medium' && item.spiceLevel !== 'Medium') return false;
      if (criteria.heat === 'spicy' && item.spiceLevel !== 'Rayalaseema Fiery') return false;
    }

    return matchesMenuSearchQuery(item, criteria.query);
  });
}

const CULINARY_KEYWORDS = [
  'gongura',
  'natukodi',
  'paneer',
  'biryani',
  'dosa',
  'goat',
  'mutton',
  'shrimp',
  'royyala',
  'chicken',
  'kodi',
  'vankaya',
  'ragi',
  'pulav',
  'gobi',
  'egg',
  'fish',
  'masala',
  'manchurian',
  'chili',
  'pepper',
  'tikka',
  'idli',
  'naan',
  'ulavacharu',
  'kura',
  'vepudu',
  'fry',
  'curry',
  'dum',
  'garlic',
  'butter',
  'cheese',
  'kurma',
  'podi',
  'ghee',
  'apollo',
  'mughlai',
  'chettinad',
  'andhra',
  'rayalaseema',
  '65',
  '555',
] as const;

const STOP_WORDS = new Set([
  'with',
  'and',
  'the',
  'from',
  'over',
  'into',
  'served',
  'cooked',
  'spiced',
  'style',
  'fresh',
  'warm',
  'rice',
  'special',
  'specials',
]);

function extractSearchKeywords(item: MenuItem): Set<string> {
  const text = `${item.name} ${item.description} ${item.subcategory}`.toLowerCase();
  const tokens = new Set<string>();

  for (const kw of CULINARY_KEYWORDS) {
    if (text.includes(kw)) tokens.add(kw);
  }

  for (const word of text.split(/[^a-z0-9]+/)) {
    if (word.length >= 4 && !STOP_WORDS.has(word)) {
      tokens.add(word);
    }
  }
  return tokens;
}

/**
 * Finds up to `limit` related dishes that did NOT match the active search query,
 * ranked by shared category/subcategory with the top match and shared culinary keywords.
 */
export function findRelatedDishes(
  allItems: MenuItem[],
  matchedItems: MenuItem[],
  query: string,
  limit = 6
): MenuItem[] {
  if (matchedItems.length === 0) return [];

  const topMatch = matchedItems[0];
  const matchedIds = new Set(matchedItems.map((item) => item.id));
  const topKeywords = extractSearchKeywords(topMatch);

  for (const extra of matchedItems.slice(1, 4)) {
    for (const kw of extractSearchKeywords(extra)) {
      topKeywords.add(kw);
    }
  }

  const scored: Array<{ item: MenuItem; score: number; index: number }> = [];

  allItems.forEach((candidate, index) => {
    if (matchedIds.has(candidate.id)) return;
    if (matchesMenuSearchQuery(candidate, query)) return;

    let score = 0;
    if (candidate.category === topMatch.category) score += 2;
    if (candidate.subcategory === topMatch.subcategory) score += 3;

    const candidateText = `${candidate.name} ${candidate.description} ${candidate.subcategory} ${candidate.categoryLabel}`.toLowerCase();
    for (const kw of topKeywords) {
      if (candidateText.includes(kw)) {
        score += 2;
      }
    }

    if (score > 0) {
      scored.push({ item: candidate, score, index });
    }
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  return scored.slice(0, limit).map((entry) => entry.item);
}

export interface TextHighlightPart {
  text: string;
  isMatch: boolean;
}

export function splitHighlightMatches(text: string, query: string): TextHighlightPart[] {
  const trimmed = query.trim();
  if (!trimmed) return [{ text, isMatch: false }];

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const parts: TextHighlightPart[] = [];

  let cursor = 0;
  let matchIdx = lowerText.indexOf(lowerQuery, cursor);

  while (matchIdx !== -1) {
    if (matchIdx > cursor) {
      parts.push({ text: text.slice(cursor, matchIdx), isMatch: false });
    }
    parts.push({ text: text.slice(matchIdx, matchIdx + trimmed.length), isMatch: true });
    cursor = matchIdx + trimmed.length;
    matchIdx = lowerText.indexOf(lowerQuery, cursor);
  }

  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), isMatch: false });
  }

  return parts.length > 0 ? parts : [{ text, isMatch: false }];
}

export function validateCateringInquiry(form: CateringInquiryForm): CateringValidationResult {
  const errors: CateringValidationResult['errors'] = {};

  if (!form.name.trim() || form.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  const contactTrimmed = form.contact.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactTrimmed);
  const digitsOnly = contactTrimmed.replace(/\D/g, '');
  const isPhone = digitsOnly.length >= 10;
  if (!contactTrimmed || (!isEmail && !isPhone)) {
    errors.contact = 'Enter a valid email address or 10-digit phone number.';
  }

  if (!form.eventDate.trim()) {
    errors.eventDate = 'Please select an event date.';
  }

  const guests = Number(form.guestCount);
  if (!form.guestCount.trim() || Number.isNaN(guests) || guests < 10) {
    errors.guestCount = 'Minimum catering order is for 10 guests.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface WheelCardGeometry {
  angleDeg: number;
  x: number;
  y: number;
  z: number;
  rotateZ: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isVisible: boolean;
}

/**
 * Computes deterministic 3D wheel geometry for a card on a large circular arc
 * whose pivot sits ~500px below the hero center.
 */
export function computeWheelCardTransform(
  index: number,
  totalCards: number,
  rotationDeg: number,
  hoveredIndex: number | null,
  dealProgress: number,
  radiusPx = 740
): WheelCardGeometry {
  const stepDeg = 360 / totalCards;
  // Normalize angle around 0 deg (top center of circle) into [-180, 180]
  let rawAngle = (index * stepDeg + rotationDeg) % 360;
  if (rawAngle > 180) rawAngle -= 360;
  if (rawAngle < -180) rawAngle += 360;

  const rad = (rawAngle * Math.PI) / 180;
  const fanX = Math.sin(rad) * radiusPx;
  const fanY = (1 - Math.cos(rad)) * radiusPx;

  // During the deal (0 -> 1), cards start stacked low at center and fan outward
  const clampedDeal = Math.max(0, Math.min(1, dealProgress));
  const x = fanX * clampedDeal;
  const y = (1 - clampedDeal) * 260 + fanY * clampedDeal;

  const absAngle = Math.abs(rawAngle);
  const rotateZ = rawAngle * clampedDeal;
  const finalY = y;

  const isVisible = absAngle <= 68;
  const opacity = isVisible
    ? Math.max(0.25, Math.min(1, 1 - Math.max(0, absAngle - 36) / 34))
    : 0;

  return {
    angleDeg: rawAngle,
    x,
    y: finalY,
    z: 0,
    rotateZ,
    scale: 1,
    opacity: opacity * (0.2 + 0.8 * clampedDeal),
    zIndex: 10,
    isVisible,
  };
}
