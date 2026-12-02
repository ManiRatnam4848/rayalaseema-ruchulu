import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import { itemsInCategory } from '../data/siteData';
import type { CategoryId, DishVariant, MenuItem } from '../types/menu';
import { MenuCard } from './MenuCard';
import { SectionRevealHeading } from './SectionRevealHeading';

interface MenuSectionsProps {
  onAddToCart: (item: MenuItem, variant?: DishVariant) => void;
  items?: MenuItem[];
  activeCategory?: CategoryId | 'all';
  showRayalaseemaSpecials?: boolean;
}

interface CraftPairingCardProps {
  categoryId: CategoryId;
  subcategory: string;
  emptyCols: 1 | 2 | 3;
}

const CATEGORY_CRAFT_COPY: Record<
  CategoryId,
  { kicker: string; title: string; body: string; pairing: string }
> = {
  'rayalaseema-specials': {
    kicker: 'Hearth Craft',
    title: 'Stone-Ground Masalas & Ragi Heritage',
    body: 'Each Rayalaseema signature is simmered over slow flame with freshly roasted Guntur chilies and house-ground spice blends.',
    pairing: 'Pair with Butter Naan or cool Cucumber Raita',
  },
  breakfast: {
    kicker: 'Morning Tiffin Craft',
    title: 'Stone-Ground Chutneys & Piping-Hot Sambar',
    body: 'Every crisp dosa and pillowy idli is served alongside fresh coconut-peanut chutney, roasted ginger-chili pachadi, and simmering drumstick sambar.',
    pairing: 'Ask for extra roasted Podi & Pure Clarified Ghee',
  },
  appetizers: {
    kicker: 'Wok & Skillet',
    title: 'Curry-Leaf Tempering & Andhra Spice Craft',
    body: 'From crackled mustard seeds and Tellicherry peppercorns to crisp blistered curry leaves, our starters balance crunch, citrus, and lively warmth.',
    pairing: 'Available Dry or Wet · Custom Spice Heat',
  },
  entrees: {
    kicker: 'Kitchen Lineage',
    title: 'House-Roasted Rayalaseema Spice Blends',
    body: 'Slow-simmered gravies finished with sesame-peanut pastes, wild tamarind pulp, and hand-pounded coriander roasted fresh each morning.',
    pairing: 'Served with Steamed White Rice or Flaky Parotta',
  },
  biryanis: {
    kicker: 'Copper Handi Craft',
    title: 'Slow-Sealed Dum Craft & Mirchi Ka Salan',
    body: 'Aged long-grain basmati steeped in saffron milk, browned shallots, and mint leaves, packed hot with roasted peanut mirchi ka salan and cool raita.',
    pairing: 'Upgrade any Biryani to Family Pack or Party Bucket',
  },
  'non-vegetarian': {
    kicker: 'Feasts & Gatherings',
    title: 'Family Packs & Party Catering Trays',
    body: 'Hosting a weekend dinner or celebration? Order generous Biryani Buckets (serves 10–12) or pair bone-in goat curries with flaky layered parottas.',
    pairing: 'Catering: (972) 704-3192 · Freshly Prepared',
  },
  'kids-specials': {
    kicker: 'Young Palates',
    title: 'Mild, Kid-Approved Favorites',
    body: 'Prepared with gentle warmth, wholesome ingredients, and crisp golden textures designed specifically for younger diners.',
    pairing: 'Cool Mango or Sweet Yogurt Raita on Request',
  },
};

function EditorialCraftCard({ categoryId, subcategory, emptyCols }: CraftPairingCardProps) {
  const craft = CATEGORY_CRAFT_COPY[categoryId];

  // Explicit static Tailwind classes so Tailwind v4 never purges dynamic spans
  const spanClass =
    emptyCols === 1
      ? 'sm:col-span-1 lg:col-span-1'
      : emptyCols === 2
        ? 'sm:col-span-2 lg:col-span-2'
        : 'sm:col-span-1 lg:col-span-3';

  return (
    <aside
      data-testid={`craft-pairing-${categoryId}`}
      className={`${spanClass} min-w-0 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#FAF7F2] via-[#F4ECDC] to-[#EBD9BA] border border-[#C59B3E]/60 p-5 sm:p-6 flex flex-col justify-between shadow-xs`}
    >
      {/* Inner Double Antique Gold Hairline Rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-lg border border-[#C59B3E]/35"
      />

      {/* Subtle Temple-Pillar Watermark */}
      <svg
        width="120"
        height="100"
        viewBox="0 0 88 68"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 -right-2 text-[#4A0E14] opacity-[0.06]"
      >
        <path
          d="M37 8H51M33 13H55M24 19H64M16 24H72M20 24V54M68 24V54M44 24V54M15 24H25M15 54H25M63 24H73M63 54H73M39 54H49M10 58H78"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
          <Sparkles className="w-3 h-3 shrink-0" />
          <span>
            {craft.kicker} · {subcategory}
          </span>
        </div>

        <h4 className="mt-2 font-serif text-xl sm:text-2xl font-semibold text-[#4A0E14] leading-snug">
          {craft.title}
        </h4>

        <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231F20]/80 max-w-2xl">
          {craft.body}
        </p>
      </div>

      <div className="relative z-10 mt-5 pt-3 border-t border-[#C59B3E]/35 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14]">
        <span>{craft.pairing}</span>
        <Link
          to="/#catering"
          className="text-[#C59B3E] hover:text-[#4A0E14] transition-colors"
        >
          Catering &amp; Bulk →
        </Link>
      </div>
    </aside>
  );
}

const CATEGORY_NOTES: Record<CategoryId, string> = {
  'rayalaseema-specials':
    'Our iconic country-kitchen plates crafted with ragi millet, Guntur chilies, roasted peanuts, and stone-ground spices.',
  breakfast:
    'Crisp morning tiffins, fragrant Indo-Chinese wok favorites, and charcoal-roasted tandoori kababs.',
  appetizers:
    'Fiery Andhra starters, wok-tossed Manchurian classics, and coastal seafood fries.',
  entrees:
    'Slow-simmered vegetarian curries, homestyle Andhra gravies, and rich Mughlai specialties.',
  biryanis:
    'Aged basmati sealed under dum with fresh mint, saffron, and regional masalas. Choose Regular, Family Pack, or Biryani Bucket.',
  'non-vegetarian':
    'Tender bone-in and boneless goat biryanis, coastal seafood biryanis, and freshly baked accompaniments.',
  'kids-specials':
    'Gentle, mildly spiced favorites crafted for younger appetites, alongside our generous Family Pack deal.',
};

export function MenuSections({
  onAddToCart,
  items: itemsProp,
  activeCategory = 'all',
  showRayalaseemaSpecials = true,
}: MenuSectionsProps) {
  const { categories: CATEGORIES, menuItems } = useSiteData();
  const items = itemsProp ?? menuItems;
  return (
    <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-16 sm:space-y-20">
      {CATEGORIES.map((category) => {
        if (!showRayalaseemaSpecials && category.id === 'rayalaseema-specials') {
          return null;
        }
        if (activeCategory !== 'all' && category.id !== activeCategory) {
          return null;
        }

        const categoryItems = itemsInCategory(items, category.id);
        if (categoryItems.length === 0) {
          return null;
        }

        const subcategories = Array.from(new Set(categoryItems.map((item) => item.subcategory)));

        return (
          <section
            key={category.id}
            id={category.id}
            data-category-section={category.id}
            className="scroll-mt-44"
          >
            {/* Section Header */}
            <div className="pb-6 border-b border-[#4A0E14]/20 flex flex-col md:flex-row md:items-end justify-between gap-3">
              <SectionRevealHeading
                eyebrow="Rayalaseema Ruchulu Menu"
                heading={category.shortLabel}
                eyebrowClassName="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]"
                headingClassName="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#4A0E14]"
              />
              <p className="text-xs sm:text-sm text-[#231F20]/75 max-w-xl leading-relaxed">
                {CATEGORY_NOTES[category.id]}
              </p>
            </div>

            {/* Family Pack Feature Callout inside Biryanis & Kids Specials */}
            {(category.id === 'biryanis' || category.id === 'kids-specials') && (
              <div className="mt-6 rounded-xl bg-[#4A0E14] text-[#FAF7F2] px-6 py-4 border border-[#C59B3E]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E] shrink-0">
                    Family Pack Deal
                  </span>
                  <span className="text-sm font-serif text-[#FAF7F2]">
                    Family Pack Includes: Biryani for 3 people + Appetizer + Dessert (Chef&apos;s
                    Choice)
                  </span>
                </div>
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#C59B3E] shrink-0">
                  Available on All Biryanis
                </span>
              </div>
            )}

            {/* Subcategory Groups with Zero Empty Trailing Grid Spaces */}
            <div className="mt-8 space-y-12">
              {subcategories.map((sub) => {
                const subItems = categoryItems.filter((item) => item.subcategory === sub);
                const remainder = subItems.length % 4;
                const emptyCols = remainder !== 0 ? ((4 - remainder) as 1 | 2 | 3) : null;

                return (
                  <div key={sub}>
                    {subcategories.length > 1 && (
                      <div className="flex items-center gap-4 mb-5">
                        <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-[#4A0E14]">
                          {sub}
                        </h3>
                        <div className="h-px flex-1 bg-[#4A0E14]/12" />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                      {subItems.map((item) => (
                        <MenuCard key={item.id} item={item} onAddToCart={onAddToCart} />
                      ))}
                      {emptyCols !== null && (
                        <EditorialCraftCard
                          categoryId={category.id}
                          subcategory={sub}
                          emptyCols={emptyCols}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
