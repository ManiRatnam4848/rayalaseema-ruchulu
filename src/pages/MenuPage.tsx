import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { EditorialShowcase } from '../components/EditorialShowcase';
import { MenuFilterBar, type CategoryChipOption } from '../components/MenuFilterBar';
import { MenuHeaderBanner } from '../components/MenuHeaderBanner';
import { MenuSearchResults } from '../components/MenuSearchResults';
import { MenuSections } from '../components/MenuSections';
import { useLenisScroll } from '../context/LenisContext';
import { useSiteData } from '../context/SiteDataContext';
import { itemsInCategory } from '../data/siteData';
import type { CategoryId, DishVariant, HeatFilter, MenuItem } from '../types/menu';
import { filterMenuItemsWithCriteria, findRelatedDishes } from '../utils/menuLogic';

interface MenuPageProps {
  onAddToCart: (item: MenuItem, variant?: DishVariant) => void;
}

interface MenuLocationState {
  focusSearch?: number;
}

export function MenuPage({ onAddToCart }: MenuPageProps) {
  const { categories: CATEGORIES, menuItems: MENU_ITEMS } = useSiteData();
  const location = useLocation();
  const { scrollTo } = useLenisScroll();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [vegetarianOnly, setVegetarianOnly] = useState(false);
  const [nonVegOnly, setNonVegOnly] = useState(false);
  const [chefSignatureOnly, setChefSignatureOnly] = useState(false);
  const [heat, setHeat] = useState<HeatFilter>('any');

  // Debounce live search by 150ms
  useEffect(() => {
    if (searchInput === '') {
      setDebouncedQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Focus search input when arriving via navbar Search icon
  useEffect(() => {
    const state = location.state as MenuLocationState | null;
    const params = new URLSearchParams(location.search);
    if (state?.focusSearch || params.get('focus') === 'search') {
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [location.state, location.search]);

  // If navigating to /menu#<category-id>, reset restrictive filters so the target section is visible
  useEffect(() => {
    if (!location.hash) return;
    const targetId = location.hash.replace('#', '');
    if (CATEGORIES.some((cat) => cat.id === targetId)) {
      setActiveCategory('all');
      setSearchInput('');
      setDebouncedQuery('');
    }
  }, [CATEGORIES, location.hash]);

  const categoryChipOptions: CategoryChipOption[] = useMemo(() => {
    return [
      { id: 'all', label: 'All', count: MENU_ITEMS.length },
      ...CATEGORIES.map((cat) => ({
        id: cat.id,
        label: cat.shortLabel,
        count: itemsInCategory(MENU_ITEMS, cat.id).length,
      })),
    ];
  }, [CATEGORIES, MENU_ITEMS]);

  const filteredItems = useMemo(
    () =>
      filterMenuItemsWithCriteria(MENU_ITEMS, {
        query: debouncedQuery,
        category: activeCategory,
        vegetarianOnly,
        nonVegOnly,
        chefSignatureOnly,
        heat,
      }),
    [MENU_ITEMS, debouncedQuery, activeCategory, vegetarianOnly, nonVegOnly, chefSignatureOnly, heat]
  );

  const hasSearchQuery = debouncedQuery.trim().length > 0;

  const relatedDishes = useMemo(() => {
    if (!hasSearchQuery || filteredItems.length === 0) return [];
    return findRelatedDishes(MENU_ITEMS, filteredItems, debouncedQuery, 6);
  }, [MENU_ITEMS, hasSearchQuery, filteredItems, debouncedQuery]);

  const isUnfiltered =
    !hasSearchQuery &&
    searchInput.trim() === '' &&
    activeCategory === 'all' &&
    !vegetarianOnly &&
    !nonVegOnly &&
    !chefSignatureOnly &&
    heat === 'any';

  // When a chip or filter changes, bring the start of the results into view
  // (otherwise a shorter list leaves the visitor at the bottom of the page).
  const isFirstFilterRender = useRef(true);
  useEffect(() => {
    if (isFirstFilterRender.current) {
      isFirstFilterRender.current = false;
      return;
    }
    const target = document.getElementById('menu-results');
    if (!target) return;
    const stickyBarBottom = 220;
    if (target.getBoundingClientRect().top < stickyBarBottom) scrollTo('#menu-results');
  }, [activeCategory, vegetarianOnly, nonVegOnly, chefSignatureOnly, heat, scrollTo]);

  const handleClearAllFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedQuery('');
    setActiveCategory('all');
    setVegetarianOnly(false);
    setNonVegOnly(false);
    setChefSignatureOnly(false);
    setHeat('any');
  }, []);

  const handleJumpToCategory = useCallback(
    (categoryId: CategoryId) => {
      scrollTo(`#${categoryId}`);
    },
    [scrollTo]
  );

  return (
    <div className="pt-[72px] flex-1">
      <MenuHeaderBanner />

      <MenuFilterBar
        query={searchInput}
        onQueryChange={setSearchInput}
        onClearQuery={() => {
          setSearchInput('');
          setDebouncedQuery('');
        }}
        vegetarianOnly={vegetarianOnly}
        onToggleVegetarian={() => {
          setVegetarianOnly((prev) => {
            const next = !prev;
            if (next) setNonVegOnly(false);
            return next;
          });
        }}
        nonVegOnly={nonVegOnly}
        onToggleNonVeg={() => {
          setNonVegOnly((prev) => {
            const next = !prev;
            if (next) setVegetarianOnly(false);
            return next;
          });
        }}
        chefSignatureOnly={chefSignatureOnly}
        onToggleChefSignature={() => setChefSignatureOnly((prev) => !prev)}
        heat={heat}
        onHeatChange={setHeat}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        categories={categoryChipOptions}
        searchInputRef={searchInputRef}
      />

      {/* Live Result Count Bar */}
      <div id="menu-results" className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-6 flex flex-wrap items-center justify-between gap-2">
        <p data-testid="menu-results-count" className="text-xs sm:text-sm text-[#4A0E14]/80">
          <span className="font-serif text-lg sm:text-xl font-semibold text-[#4A0E14] tabular-nums">
            {filteredItems.length}
          </span>{' '}
          {filteredItems.length === 1 ? 'dish' : 'dishes'}
        </p>

        {!isUnfiltered && (
          <button
            type="button"
            onClick={handleClearAllFilters}
            className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#4A0E14] hover:text-[#C59B3E] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Unfiltered Editorial Signature Highlights */}
      {isUnfiltered && (
        <div className="mt-4">
          <EditorialShowcase
            onAddToCart={onAddToCart}
            onJumpToCategory={handleJumpToCategory}
            variant="flat"
          />
        </div>
      )}

      {/* Search Results OR Category Menu Grid OR Empty State */}
      {filteredItems.length === 0 ? (
        <section
          aria-label="No matching dishes"
          data-testid="menu-empty-state"
          className="max-w-[1400px] mx-auto px-4 sm:px-8 py-16 sm:py-24 text-center"
        >
          <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A0E14]">
            No dishes match. Try fewer filters.
          </p>
          <p className="mt-2 text-xs sm:text-sm text-[#231F20]/70">
            Adjust your search term, dietary selection, heat preference, or category chip.
          </p>
          <button
            type="button"
            onClick={handleClearAllFilters}
            data-testid="empty-clear-filters-btn"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#4A0E14] hover:bg-[#6A161F] text-[#FAF7F2] px-6 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
          >
            Clear all filters
          </button>
        </section>
      ) : hasSearchQuery ? (
        <MenuSearchResults
          query={debouncedQuery}
          matchedItems={filteredItems}
          relatedItems={relatedDishes}
          onAddToCart={onAddToCart}
        />
      ) : (
        <MenuSections
          onAddToCart={onAddToCart}
          items={filteredItems}
          activeCategory={activeCategory}
          showRayalaseemaSpecials={true}
        />
      )}
    </div>
  );
}
