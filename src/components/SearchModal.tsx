import { AnimatePresence, motion } from 'motion/react';
import { Plus, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import type { DishVariant, MenuItem } from '../types/menu';
import { filterMenuItems, formatUsd } from '../utils/menuLogic';
import { DishImage } from './DishImage';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: MenuItem, variant?: DishVariant) => void;
}

export function SearchModal({ isOpen, onClose, onAddToCart }: SearchModalProps) {
  const { menuItems: MENU_ITEMS } = useSiteData();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const results = filterMenuItems(MENU_ITEMS, query).slice(0, 12);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search menu"
          className="fixed inset-0 z-[100] flex items-start justify-center pt-16 sm:pt-24 px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#231F20]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-2xl bg-[#FAF7F2] rounded-xl shadow-2xl border border-[#4A0E14]/20 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#4A0E14]/15 flex items-center gap-3">
              <Search className="w-4 h-4 text-[#4A0E14]/70 shrink-0" />
              <label htmlFor="menu-search-input" className="sr-only">
                Search dishes, biryanis, or dosas
              </label>
              <input
                ref={inputRef}
                id="menu-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Ragi Sangati, Gongura, Dosa, Biryani..."
                className="flex-1 bg-transparent text-sm text-[#231F20] placeholder:text-[#231F20]/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 rounded-full text-[#4A0E14] hover:bg-[#4A0E14]/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div data-lenis-prevent className="max-h-[60vh] overflow-y-auto p-4 sm:p-5">
              {results.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-serif text-lg text-[#4A0E14]">No dishes matched &ldquo;{query}&rdquo;</p>
                  <p className="mt-1 text-xs text-[#231F20]/70">
                    Try searching for Natukodi, Gutti Vankaya, Biryani, Dosa, or Shrimp.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#4A0E14]/10">
                  {results.map((item) => (
                    <li
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#4A0E14]/10">
                          <DishImage src={item.image} alt={item.name} className="w-full h-full" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#C59B3E]">
                            {item.categoryLabel} · {item.subcategory}
                          </p>
                          <p className="font-serif text-base font-semibold text-[#4A0E14] truncate">
                            {item.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-semibold text-[#4A0E14] tabular-nums">
                          {formatUsd(item.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddToCart(item, item.variants?.[0])}
                          aria-label={`Add ${item.name} to order`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#4A0E14] hover:bg-[#C59B3E] text-[#FAF7F2] hover:text-[#231F20] px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
