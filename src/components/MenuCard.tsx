import { Check, Flame, Plus } from 'lucide-react';
import { useState } from 'react';
import type { DishVariant, MenuItem } from '../types/menu';
import { formatUsd, splitHighlightMatches } from '../utils/menuLogic';
import { DishImage } from './DishImage';

interface MenuCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem, variant?: DishVariant) => void;
  highlightQuery?: string;
}

export function MenuCard({ item, onAddToCart, highlightQuery = '' }: MenuCardProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant = item.variants?.[selectedVariantIdx];
  const displayPrice = activeVariant ? activeVariant.price : item.price;

  const handleAdd = () => {
    onAddToCart(item, activeVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const nameParts = splitHighlightMatches(item.name, highlightQuery);

  return (
    <article
      data-testid={`menu-card-${item.id}`}
      className="group min-w-0 bg-[#FAF7F2] rounded-xl border border-[#4A0E14]/12 p-4 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.025] hover:shadow-[0_20px_40px_-15px_rgba(74,14,20,0.22)] hover:border-[#C59B3E]"
    >
      <div>
        <div className="aspect-[4/3] w-full rounded-lg overflow-hidden mb-3 bg-[#1D080A]">
          <DishImage src={item.image} alt={item.name} className="w-full h-full" />
        </div>

        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#C59B3E]">
          <span className="truncate">{item.subcategory}</span>
          {item.dietary && item.dietary.toLowerCase() !== item.subcategory.toLowerCase() && (
            <span className="text-[#4A0E14]/65 shrink-0">{item.dietary}</span>
          )}
        </div>

        <h4 className="mt-1 font-serif text-lg font-semibold text-[#4A0E14] leading-snug">
          {nameParts.map((part, idx) =>
            part.isMatch ? (
              <mark
                key={`${idx}-${part.text}`}
                className="bg-transparent text-inherit underline decoration-[#C59B3E] decoration-2 underline-offset-4"
              >
                {part.text}
              </mark>
            ) : (
              <span key={`${idx}-${part.text}`}>{part.text}</span>
            )
          )}
        </h4>

        {item.spiceLevel && (
          <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.1em] uppercase text-[#8B681E]">
            <Flame className="w-3 h-3 text-[#C59B3E] shrink-0" />
            <span>{item.spiceLevel}</span>
          </div>
        )}

        <p className="mt-1.5 text-xs leading-relaxed text-[#231F20]/80">
          {item.description}
        </p>

        {/* Interactive variant / size selector */}
        {item.variants && item.variants.length > 0 && (
          <div
            role="group"
            aria-label={`Select option for ${item.name}`}
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {item.variants.map((variant, idx) => {
              const isSelected = idx === selectedVariantIdx;
              return (
                <button
                  key={variant.label}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  aria-pressed={isSelected}
                  className={`px-2 py-1 rounded text-[10px] font-semibold tracking-[0.06em] transition-colors border tabular-nums cursor-pointer ${
                    isSelected
                      ? 'bg-[#4A0E14] text-[#FAF7F2] border-[#4A0E14]'
                      : 'bg-[#F5F1E8] text-[#4A0E14] border-[#4A0E14]/20 hover:border-[#C59B3E]'
                  }`}
                >
                  {variant.label} · {formatUsd(variant.price)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[#4A0E14]/10 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#4A0E14] tabular-nums">
          {formatUsd(displayPrice)}
        </span>

        {item.isAvailable === false ? (
          <span className="inline-flex items-center rounded-full border border-[#4A0E14]/20 bg-[#4A0E14]/5 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A0E14]/60">
            Sold out today
          </span>
        ) : (
        <button
          type="button"
          onClick={handleAdd}
          aria-label={`Add ${item.name}${activeVariant ? ` (${activeVariant.label})` : ''} to order`}
          className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer shrink-0 ${
            justAdded
              ? 'bg-[#C59B3E] text-[#231F20]'
              : 'bg-[#F5F1E8] group-hover:bg-[#4A0E14] text-[#4A0E14] group-hover:text-[#FAF7F2] border border-[#4A0E14]/25 group-hover:border-[#4A0E14]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3 h-3" />
              <span>Added</span>
            </>
          ) : (
            <>
              <Plus className="w-3 h-3" />
              <span>Add to Order</span>
            </>
          )}
        </button>
        )}
      </div>
    </article>
  );
}
