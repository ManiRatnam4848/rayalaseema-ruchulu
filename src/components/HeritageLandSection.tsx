import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import type { MenuItem } from '../types/menu';
import { DishImage } from './DishImage';
import { SectionRevealHeading } from './SectionRevealHeading';

interface HeritageLandSectionProps {
  onAddToCart: (item: MenuItem) => void;
}

interface HeritageDishSpec {
  menuItemId: string;
  story: string;
  description: string;
}

const HERITAGE_DISHES: readonly HeritageDishSpec[] = [
  {
    menuItemId: 'spec-ragi-natukodi',
    story: 'The everyday strength food of Rayalaseema farmers.',
    description:
      'Steamed finger-millet balls served hot with fiery stone-ground country chicken curry.',
  },
  {
    menuItemId: 'spec-gutti-vankaya',
    story: 'Festive stuffed brinjal, cooked for weddings and Sankranti.',
    description:
      'Tender baby eggplants slow-braised in roasted peanut, sesame, coconut, and tamarind masala.',
  },
  {
    menuItemId: 'spec-natukodi-pulusu',
    story: 'Village country-chicken curry, slow and fiery.',
    description:
      'Free-range country chicken simmered patiently with Guntur red chilies, shallots, and spices.',
  },
  {
    menuItemId: 'spec-ulavacharu-biryani',
    story: 'Horse-gram broth, a royal Andhra secret.',
    description:
      'Fragrant saffron basmati layered with six-hour reduced horse-gram essence and whole spices.',
  },
];

export function HeritageLandSection({ onAddToCart }: HeritageLandSectionProps) {
  const { menuItems } = useSiteData();
  const prefersReducedMotion = useReducedMotion();
  const patternId = `kolam-pattern-${useId().replace(/:/g, '')}`;

  const resolvedCards = HERITAGE_DISHES.map((spec) => {
    const item = menuItems.find((entry) => entry.id === spec.menuItemId) ?? menuItems[0];
    return { ...spec, item };
  });

  return (
    <section
      id="heritage"
      aria-label="The Land of Rayalaseema"
      className="relative z-10 overflow-hidden bg-[#FAF7F2] border-t border-[#C59B3E]/25 py-16 sm:py-24 scroll-mt-24"
    >
      {/* Subtle 4% opacity temple / kolam inline SVG line pattern */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.04] text-[#4A0E14]"
      >
        <defs>
          <pattern id={patternId} width="80" height="80" patternUnits="userSpaceOnUse">
            <path
              d="M40 6 L74 40 L40 74 L6 40 Z M40 18 L62 40 L40 62 L18 40 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="40" cy="40" r="5" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle cx="40" cy="6" r="2" fill="currentColor" />
            <circle cx="74" cy="40" r="2" fill="currentColor" />
            <circle cx="40" cy="74" r="2" fill="currentColor" />
            <circle cx="6" cy="40" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8">
        {/* Top Two-Column Editorial Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-12 sm:mb-14">
          <div className="lg:col-span-5">
            <SectionRevealHeading
              eyebrow="OUR HERITAGE"
              heading="The Land of Rayalaseema"
              eyebrowClassName="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]"
              headingClassName="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#4A0E14] leading-tight"
            />
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-3 text-sm sm:text-[15px] leading-relaxed text-[#231F20]/85"
          >
            <p>
              Rayalaseema is the dry, sun-baked heartland of southern Andhra Pradesh (Kurnool,
              Kadapa, Anantapur, Chittoor), where cooking is bold, fiery and honest.
            </p>
            <p>
              Stone-ground millet, country chicken, fiery red chilies, tangy gongura and
              slow-cooked curries passed down through village kitchens define every table we set.
            </p>
          </motion.div>
        </div>

        {/* 4 Heritage Dish Cards: 4 columns desktop, 2x2 tablet, 1 column mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {resolvedCards.map((card, idx) => (
            <motion.article
              key={card.menuItemId}
              data-testid={`heritage-card-${card.menuItemId}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.65,
                delay: prefersReducedMotion ? 0 : idx * 0.08,
                ease: 'easeOut',
              }}
              className="group bg-[#FAF7F2] rounded-2xl border border-[#C59B3E]/40 hover:border-[#C59B3E] shadow-[0_14px_34px_-14px_rgba(74,14,20,0.16)] hover:shadow-[0_22px_44px_-14px_rgba(74,14,20,0.28)] transition-all duration-300 ease-out hover:-translate-y-2 p-3.5 flex flex-col justify-between"
            >
              <div>
                {/* Temple-arch shaped tall dish photo */}
                <div className="relative h-60 sm:h-64 w-full rounded-t-[130px] rounded-b-lg overflow-hidden border border-[#C59B3E]/45 bg-[#1D080A]">
                  <DishImage
                    src={card.item.image}
                    alt={card.item.name}
                    className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1.5 rounded-t-[124px] rounded-b-md border border-[#FAF7F2]/25"
                  />
                </div>

                <div className="pt-4 px-1.5">
                  <h3 className="font-serif text-xl font-semibold text-[#4A0E14] leading-snug">
                    {card.item.name}
                  </h3>
                  <p className="mt-1.5 text-xs italic font-medium text-[#8B681E] leading-snug">
                    &ldquo;{card.story}&rdquo;
                  </p>
                  <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231F20]/80 line-clamp-2">
                    {card.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 px-1.5 border-t border-[#C59B3E]/25 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onAddToCart(card.item)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4A0E14] hover:text-[#C59B3E] transition-colors cursor-pointer"
                >
                  <span>Taste it →</span>
                </button>
                <span className="text-xs font-semibold tabular-nums text-[#C59B3E]">
                  ${card.item.price.toFixed(2)}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
