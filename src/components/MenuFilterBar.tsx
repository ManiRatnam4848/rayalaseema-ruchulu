import { ChevronLeft, ChevronRight, Flame, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CategoryId, HeatFilter } from '../types/menu';

export interface CategoryChipOption {
  id: CategoryId | 'all';
  label: string;
  count: number;
}

interface MenuFilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onClearQuery: () => void;
  vegetarianOnly: boolean;
  onToggleVegetarian: () => void;
  nonVegOnly: boolean;
  onToggleNonVeg: () => void;
  chefSignatureOnly: boolean;
  onToggleChefSignature: () => void;
  heat: HeatFilter;
  onHeatChange: (heat: HeatFilter) => void;
  activeCategory: CategoryId | 'all';
  onSelectCategory: (category: CategoryId | 'all') => void;
  categories: CategoryChipOption[];
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const HEAT_OPTIONS: ReadonlyArray<{ id: HeatFilter; label: string }> = [
  { id: 'any', label: 'Any heat' },
  { id: 'mild', label: 'Mild' },
  { id: 'medium', label: 'Medium' },
  { id: 'spicy', label: 'Spicy' },
];

export function MenuFilterBar({
  query,
  onQueryChange,
  onClearQuery,
  vegetarianOnly,
  onToggleVegetarian,
  nonVegOnly,
  onToggleNonVeg,
  chefSignatureOnly,
  onToggleChefSignature,
  heat,
  onHeatChange,
  activeCategory,
  onSelectCategory,
  categories,
  searchInputRef,
}: MenuFilterBarProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const categoryScrollRef = useRef<HTMLDivElement | null>(null);
  const [isStuck, setIsStuck] = useState(false);

  // Detect sticky engagement so soft shadow activates only when stuck
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsStuck(!entry.isIntersecting);
      },
      { rootMargin: '-73px 0px 0px 0px', threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const scrollCategoriesBy = (delta: number) => {
    categoryScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full pointer-events-none" />

      <div
        data-testid="menu-filter-bar"
        data-stuck={isStuck ? 'true' : 'false'}
        className={`sticky top-[72px] z-30 bg-[#F5F1E8] border-b border-[#C59B3E]/45 transition-shadow duration-300 ${
          isStuck ? 'shadow-[0_10px_28px_-12px_rgba(74,14,20,0.22)]' : ''
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-3.5 sm:py-4 space-y-3">
          {/* Row 1: Search Input + Diet Chips + Heat Segmented Control */}
          <div className="flex flex-col xl:flex-row xl:items-center gap-3">
            {/* Large Ivory Search Box */}
            <div className="relative flex-1 min-w-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A0E14]/55"
                strokeWidth={1.8}
              />
              <input
                ref={searchInputRef}
                type="text"
                role="searchbox"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                aria-label="Search menu dishes"
                placeholder="Search gongura, dosa, biryani…"
                data-testid="menu-search-input"
                className="w-full rounded-xl bg-[#FAF7F2] border border-[#C59B3E]/45 focus:border-[#C59B3E] focus:outline-none focus:ring-2 focus:ring-[#C59B3E]/25 pl-10 pr-10 py-2.5 text-sm text-[#231F20] placeholder:text-[#231F20]/45 transition-colors"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClearQuery();
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  data-testid="menu-search-clear"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[#4A0E14]/70 hover:text-[#4A0E14] hover:bg-[#4A0E14]/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Diet Filter Chips & Heat Segmented Control */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {/* Diet Chips */}
              <div role="group" aria-label="Dietary and signature filters" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={onToggleVegetarian}
                  aria-pressed={vegetarianOnly}
                  data-testid="filter-chip-vegetarian"
                  className={`rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.06em] border transition-colors cursor-pointer whitespace-nowrap ${
                    vegetarianOnly
                      ? 'bg-[#4A0E14] text-[#FAF7F2] border-[#4A0E14]'
                      : 'bg-[#FAF7F2] text-[#4A0E14] border-[#4A0E14]/25 hover:border-[#C59B3E]'
                  }`}
                >
                  Vegetarian
                </button>

                <button
                  type="button"
                  onClick={onToggleNonVeg}
                  aria-pressed={nonVegOnly}
                  data-testid="filter-chip-non-veg"
                  className={`rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.06em] border transition-colors cursor-pointer whitespace-nowrap ${
                    nonVegOnly
                      ? 'bg-[#4A0E14] text-[#FAF7F2] border-[#4A0E14]'
                      : 'bg-[#FAF7F2] text-[#4A0E14] border-[#4A0E14]/25 hover:border-[#C59B3E]'
                  }`}
                >
                  Non-Veg
                </button>

                <button
                  type="button"
                  onClick={onToggleChefSignature}
                  aria-pressed={chefSignatureOnly}
                  data-testid="filter-chip-signature"
                  className={`rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.06em] border transition-colors cursor-pointer whitespace-nowrap ${
                    chefSignatureOnly
                      ? 'bg-[#4A0E14] text-[#FAF7F2] border-[#4A0E14]'
                      : 'bg-[#FAF7F2] text-[#4A0E14] border-[#4A0E14]/25 hover:border-[#C59B3E]'
                  }`}
                >
                  Chef&apos;s Signature
                </button>
              </div>

              {/* Heat Segmented Control */}
              <div
                role="group"
                aria-label="Heat level filter"
                data-testid="heat-segmented-control"
                className="inline-flex flex-wrap items-center rounded-full bg-[#FAF7F2] border border-[#C59B3E]/45 p-1 gap-0.5"
              >
                <span className="sr-only">Spice heat filter</span>
                <Flame
                  aria-hidden="true"
                  className="hidden sm:inline-block w-3.5 h-3.5 ml-2 mr-1 text-[#C59B3E] shrink-0"
                />
                {HEAT_OPTIONS.map((opt) => {
                  const isActive = heat === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onHeatChange(opt.id)}
                      aria-pressed={isActive}
                      data-testid={`heat-option-${opt.id}`}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#4A0E14] text-[#FAF7F2]'
                          : 'text-[#4A0E14]/80 hover:text-[#4A0E14]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Horizontally Scrollable Category Chips + Desktop Scroll Arrows */}
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCategoriesBy(-220)}
              aria-label="Scroll categories left"
              className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-full border border-[#4A0E14]/20 bg-[#FAF7F2] text-[#4A0E14] hover:border-[#C59B3E] hover:text-[#C59B3E] transition-colors shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="relative flex-1 min-w-0">
              <div
                ref={categoryScrollRef}
                role="tablist"
                aria-label="Menu categories"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 pr-6"
              >
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`category-chip-${cat.id}`}
                      onClick={() => onSelectCategory(cat.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.06em] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#4A0E14] text-[#FAF7F2] border-[#4A0E14]'
                          : 'bg-[#FAF7F2] text-[#4A0E14] border-[#4A0E14]/20 hover:border-[#C59B3E]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`text-[10px] tabular-nums ${
                          isActive ? 'text-[#D9AD4D]' : 'text-[#4A0E14]/55'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Subtle right-edge ivory fade cue */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#F5F1E8] to-transparent"
              />
            </div>

            <button
              type="button"
              onClick={() => scrollCategoriesBy(220)}
              aria-label="Scroll categories right"
              className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-full border border-[#4A0E14]/20 bg-[#FAF7F2] text-[#4A0E14] hover:border-[#C59B3E] hover:text-[#C59B3E] transition-colors shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
