import { motion } from 'motion/react';
import { useRef } from 'react';
import { CATEGORIES, MENU_ITEMS, WHEEL_CARDS } from '../data/menuData';
import type { CategoryId } from '../types/menu';

interface CategoryBarProps {
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
}

function OrnateFeatheredArrow({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      width="38"
      height="16"
      viewBox="0 0 38 16"
      fill="none"
      aria-hidden="true"
      className={direction === 'right' ? 'rotate-180' : ''}
    >
      <path
        d="M36 8H3M3 8L9 2.5M3 8L9 13.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29 4.5L33 8L29 11.5M24 5.5L27 8L24 10.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.8"
      />
    </svg>
  );
}

export function CategoryBar({ activeCategory, onSelectCategory }: CategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const stepCategory = (direction: -1 | 1) => {
    const currentIndex = CATEGORIES.findIndex((c) => c.id === activeCategory);
    const nextIndex = (currentIndex + direction + CATEGORIES.length) % CATEGORIES.length;
    onSelectCategory(CATEGORIES[nextIndex].id);
  };

  return (
    <>
      {/* Scroll anchor so clicking Full Bar or MENUS lands cleanly below the 84px header */}
      <div id="royal-menu-categories" className="scroll-mt-28" aria-hidden="true" />

      <div className="relative z-10 bg-[#FAF7F2] border-y border-[#C59B3E]/40 shadow-[0_4px_18px_-12px_rgba(74,14,20,0.22)]">
        {/* Inner antique gold hairline rule for double-border effect */}
        <div className="border-y border-[#C59B3E]/20 my-[2px] py-2.5">
          <div className="max-w-[1400px] mx-auto px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => stepCategory(-1)}
              aria-label="Previous menu category"
              className="text-[#C59B3E] hover:text-[#4A0E14] transition-colors shrink-0 p-1 focus-visible:outline-2 focus-visible:outline-[#C59B3E] rounded"
            >
              <OrnateFeatheredArrow direction="left" />
            </button>

            <div
              ref={scrollRef}
              role="navigation"
              aria-label="Menu categories"
              className="flex items-center justify-start xl:justify-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar py-0.5"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                const count =
                  category.id === 'rayalaseema-specials'
                    ? WHEEL_CARDS.length
                    : MENU_ITEMS.filter((item) => item.category === category.id).length;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    className={`relative px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-[#C59B3E] ${
                      isActive
                        ? 'text-[#FAF7F2]'
                        : 'text-[#4A0E14]/80 hover:text-[#4A0E14] hover:drop-shadow-[0_0_8px_rgba(197,155,62,0.45)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-category-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#4A0E14] border border-[#C59B3E] shadow-[0_4px_12px_-4px_rgba(74,14,20,0.45)]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-baseline gap-1">
                      <span>{category.label}</span>
                      <sup
                        className={`text-[8.5px] font-bold tabular-nums ${
                          isActive ? 'text-[#C59B3E]' : 'text-[#C59B3E]/90'
                        }`}
                      >
                        {count}
                      </sup>
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="relative z-10 block mx-auto mt-0.5 h-[1.5px] w-2/3 bg-[#C59B3E]/85 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepCategory(1)}
              aria-label="Next menu category"
              className="text-[#C59B3E] hover:text-[#4A0E14] transition-colors shrink-0 p-1 focus-visible:outline-2 focus-visible:outline-[#C59B3E] rounded"
            >
              <OrnateFeatheredArrow direction="right" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
