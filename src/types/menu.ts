export type CategoryId =
  | 'rayalaseema-specials'
  | 'breakfast'
  | 'appetizers'
  | 'entrees'
  | 'biryanis'
  | 'non-vegetarian'
  | 'kids-specials';

export type SpiceLevel = 'Mild' | 'Medium' | 'Rayalaseema Fiery' | 'Chef Signature';

export interface DishVariant {
  label: string;
  price: number;
}

export type HeatFilter = 'any' | 'mild' | 'medium' | 'spicy';

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  categoryLabel: string;
  subcategory: string;
  description: string;
  price: number;
  variants?: DishVariant[];
  image: string;
  spiceLevel?: SpiceLevel;
  dietary?: 'Veg' | 'Non-Veg' | 'Seafood' | 'Egg';
  isVegetarian?: boolean;
  originNote?: string;
  /** Shown in the Rayalaseema Specials wheel and category. */
  isSpecial?: boolean;
  /** false = "Sold out today": shown but cannot be added. */
  isAvailable?: boolean;
}

export interface MenuFilterCriteria {
  query: string;
  category: CategoryId | 'all';
  vegetarianOnly: boolean;
  nonVegOnly: boolean;
  chefSignatureOnly: boolean;
  heat: HeatFilter;
}

export interface WheelSpecialCard {
  id: string;
  menuItemId: string;
  name: string;
  categoryLabel?: string;
  price: number;
  description: string;
  spiceLevel: SpiceLevel;
  image: string;
  imageFocus?: string;
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  tax: number;
  total: number;
}

export interface CateringInquiryForm {
  name: string;
  contact: string;
  eventDate: string;
  guestCount: string;
  preference: 'Mixed (Veg & Non-Veg)' | 'Vegetarian Feast' | 'Non-Veg Royal Spread';
  notes: string;
}

export interface CateringValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CateringInquiryForm, string>>;
}
