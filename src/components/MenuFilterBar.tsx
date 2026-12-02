import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CategoryId, DietFilter } from '../types/menu';

export interface CategoryChipOption {
  id: CategoryId | 'all';
  label: string;
  /** Dishes in this category that match the current search and diet choice. */
  count: number;
}

interface MenuFilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onClearQuery: () => void;
  diet: DietFilter;
  onDietChange: (diet: DietFilter) => void;
  activeCategory: CategoryId | 'all';
  onSelectCategory: (category: CategoryId | 'all') => void;
  categories: CategoryChipOption[];
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const DIET_OPTIONS: ReadonlyArray<{ id: DietFilter; label: string; dot?: string }> = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg', dot: 'bg-[#2F7D4A]' },
  { id: 'nonveg', label: 'Non-Veg', dot: 'bg-[#A3302A]' },
];

export function MenuFilterBar({
  query,
  onQueryChange,
  onClearQuery,
  diet,
  onDietChange,
  activeCategory,
  onSelectCategory,
  categories,
  searchInputRef,
}: MenuFilterBarProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const categoryScrollRef = useRef<HTMLDivElement | null>(null);
  const [isStuck, setIsStuck] = useState(false);
  const [isNarrow, setIsNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640);

  useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Soft shadow only while the bar is stuck under the navbar
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => setIsStuck(!entries[0].isIntersecting), {
      rootMargin: '-73px 0px 0px 0px',
      threshold: 0,
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Keep the active category chip visible inside the scrolling row
  useEffect(() => {
    const row = categoryScrollRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!row || !chip) return;
    const chipLeft = chip.offsetLeft - row.offsetLeft;
    if (chipLeft < row.scrollLeft || chipLeft + chip.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: Math.max(0, chipLeft - 24), behavior: 'smooth' });
    }
  }, [activeCategory]);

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
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-3 sm:py-4 space-y-2.5 sm:space-y-3">
          {/* Row 1: search + Veg / Non-Veg */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A0E14]/55"
                strokeWidth={1.8}
              />
              <input
                ref={searchInputRef}
                type="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) {
                    e.preventDefault();
                    onClearQuery();
                  }
                }}
                aria-label="Search menu dishes"
                placeholder={isNarrow ? 'Search' : 'Search gongura, dosa, biryani…'}
                data-testid="menu-search-input"
                className="w-full rounded-xl bg-[#FAF7F2] border border-[#C59B3E]/45 focus:border-[#C59B3E] focus:outline-none focus:ring-2 focus:ring-[#C59B3E]/25 pl-10 pr-10 py-2.5 text-sm text-[#231F20] placeholder:text-[#231F20]/45 transition-colors [&::-webkit-search-cancel-button]:hidden"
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

            <div
              role="radiogroup"
              aria-label="Diet"
              data-testid="diet-filter"
              className="inline-flex shrink-0 items-center rounded-full bg-[#FAF7F2] border border-[#C59B3E]/45 p-1"
            >
              {DIET_OPTIONS.map((opt) => {
                const isActive = diet === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => onDietChange(opt.id)}
                    data-testid={`diet-option-${opt.id}`}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap ${
                      isActive ? 'bg-[#4A0E14] text-[#FAF7F2]' : 'text-[#4A0E14]/80 hover:text-[#4A0E14]'
                    }`}
                  >
                    {opt.dot && (
                      <span
                        aria-hidden="true"
                        className={`inline-block h-2 w-2 rounded-full ${opt.dot} ${isActive ? 'ring-1 ring-[#FAF7F2]/70' : ''}`}
                      />
                    )}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: category chips */}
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
                  const isEmpty = cat.count === 0 && !isActive;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      disabled={isEmpty}
                      title={isEmpty ? 'No dishes match your search or diet choice' : undefined}
                      data-testid={`category-chip-${cat.id}`}
                      onClick={() => onSelectCategory(cat.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.06em] border transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#4A0E14] text-[#FAF7F2] border-[#4A0E14] cursor-pointer'
                          : isEmpty
                            ? 'bg-transparent text-[#4A0E14]/35 border-[#4A0E14]/10 cursor-not-allowed'
                            : 'bg-[#FAF7F2] text-[#4A0E14] border-[#4A0E14]/20 hover:border-[#C59B3E] cursor-pointer'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`text-[10px] tabular-nums ${isActive ? 'text-[#D9AD4D]' : 'text-[#4A0E14]/55'}`}>
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>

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
