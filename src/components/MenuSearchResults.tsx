import { Plus } from 'lucide-react';
import type { DishVariant, MenuItem } from '../types/menu';
import { formatUsd } from '../utils/menuLogic';
import { DishImage } from './DishImage';
import { MenuCard } from './MenuCard';

interface MenuSearchResultsProps {
  query: string;
  matchedItems: MenuItem[];
  relatedItems: MenuItem[];
  onAddToCart: (item: MenuItem, variant?: DishVariant) => void;
}

export function MenuSearchResults({
  query,
  matchedItems,
  relatedItems,
  onAddToCart,
}: MenuSearchResultsProps) {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12 sm:space-y-14">
      {/* Best Match Group */}
      <section aria-label="Best matching dishes" data-testid="best-match-section">
        <div className="pb-4 border-b border-[#4A0E14]/15 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]">
              Search Results
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#4A0E14]">
              Best match
            </h2>
          </div>
          <p className="text-xs text-[#231F20]/70">
            Showing <span className="font-serif text-sm font-semibold text-[#4A0E14]">{matchedItems.length}</span>{' '}
            {matchedItems.length === 1 ? 'dish' : 'dishes'} matching &ldquo;{query.trim()}&rdquo;
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {matchedItems.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              onAddToCart={onAddToCart}
              highlightQuery={query}
            />
          ))}
        </div>
      </section>

      {/* You Might Also Like — Horizontal Row of Related Non-Matching Dishes */}
      {relatedItems.length > 0 && (
        <section
          aria-label="You might also like"
          data-testid="related-dishes-section"
          className="pt-8 border-t border-[#C59B3E]/35"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]">
                Kitchen Pairings &amp; Similar Plates
              </p>
              <h3 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#4A0E14]">
                You might also like
              </h3>
            </div>
            <span className="text-[11px] font-medium text-[#231F20]/65">
              Complementary flavors from our kitchen
            </span>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {relatedItems.map((item) => {
              const firstVariant = item.variants?.[0];
              const price = firstVariant ? firstVariant.price : item.price;

              return (
                <article
                  key={item.id}
                  data-testid={`related-card-${item.id}`}
                  className="w-[290px] sm:w-[320px] shrink-0 rounded-xl bg-[#FAF7F2] border border-[#4A0E14]/15 hover:border-[#C59B3E] p-3 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(74,14,20,0.25)]"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-[#1D080A]">
                    <DishImage src={item.image} alt={item.name} className="w-full h-full" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-[9.5px] font-semibold tracking-[0.14em] uppercase text-[#C59B3E] truncate">
                      {item.categoryLabel}
                    </p>
                    <h4 className="mt-0.5 font-serif text-sm sm:text-[15px] font-semibold text-[#4A0E14] leading-snug line-clamp-2">
                      {item.name}
                    </h4>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#4A0E14] tabular-nums">
                        {formatUsd(price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCart(item, firstVariant)}
                        aria-label={`Add ${item.name} to order`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#4A0E14]/25 bg-[#F5F1E8] hover:bg-[#4A0E14] hover:text-[#FAF7F2] hover:border-[#4A0E14] text-[#4A0E14] px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
