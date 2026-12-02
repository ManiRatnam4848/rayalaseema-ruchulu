import { ArrowRight, Plus, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  IMG_CROP_BRINJAL_CLOSEUP,
  IMG_CROP_DOSA_CLOSEUP,
  IMG_CROP_GOLDEN_BROWNS,
  IMG_CROP_HANDI_BIRYANI,
  IMG_CROP_SAFFRON_PULAV,
  IMG_CROP_SAMBAR_TIFFIN,
  IMG_RAGI_SANGATI,
} from '../data/menuData';
import { dishPhotoUrl } from '../data/dishPhotos';
import { useSiteData } from '../context/SiteDataContext';
import type { CategoryId, MenuItem } from '../types/menu';
import { formatUsd } from '../utils/menuLogic';
import { DishImage } from './DishImage';
import { SectionRevealHeading } from './SectionRevealHeading';

interface EditorialShowcaseProps {
  onAddToCart: (item: MenuItem, variant?: { label: string; price: number }) => void;
  onJumpToCategory: (category: CategoryId) => void;
  variant?: 'overlay' | 'flat';
}

export function EditorialShowcase({
  onAddToCart,
  onJumpToCategory,
  variant = 'overlay',
}: EditorialShowcaseProps) {
  const { menuItems } = useSiteData();
  const findItem = (id: string) => menuItems.find((m) => m.id === id) || menuItems[0];

  const spotlightItem = findItem('spec-ragi-natukodi');

  // All 6 highlight cards rendered in the exact same unified horizontal editorial layout & size
  const rightHighlightCards = [
    {
      kicker: 'BREAKFAST',
      title: 'Ghee Karam Dosa',
      priceText: '$9.99',
      variantNote: 'Crisp Tiffin · Chutney & Sambar',
      description:
        'Golden rice-lentil crepe brushed with pure clarified butter and fiery red-chili garlic podi.',
      image: IMG_CROP_DOSA_CLOSEUP,
      category: 'breakfast' as CategoryId,
      item: findItem('brk-ghee-karam-dosa'),
    },
    {
      kicker: 'APPETIZERS',
      title: 'Apollo Fish',
      priceText: '$13.99',
      variantNote: 'Coastal Andhra Starter',
      description:
        'Boneless fish fillets tossed in tangy Hyderabadi yogurt-chili glaze with crisp curry leaves.',
      image: IMG_CROP_GOLDEN_BROWNS,
      category: 'appetizers' as CategoryId,
      item: findItem('app-apollo-fish'),
    },
    {
      kicker: 'ENTREES',
      title: 'Gutti Vankaya Kura',
      priceText: '$10.99',
      variantNote: 'Festive Vegetarian Heirloom',
      description:
        'Stuffed baby brinjals slow-simmered in roasted sesame, peanut, and tamarind masala.',
      image: IMG_CROP_BRINJAL_CLOSEUP,
      category: 'entrees' as CategoryId,
      item: findItem('spec-gutti-vankaya'),
    },
    {
      kicker: 'BIRYANIS',
      title: 'Chitti Muthyala Mutton Pulav',
      priceText: '$17.99',
      variantNote: 'Pearl-Grain Regional Pulav',
      description:
        'Jewel-like short-grain rice layered with tender spiced goat, ghee, and whole garam masala.',
      image: IMG_CROP_SAFFRON_PULAV,
      category: 'biryanis' as CategoryId,
      item: findItem('spec-chitti-muthyala'),
    },
    {
      kicker: 'NON-VEGETARIAN',
      title: 'Gongura Goat Dum Biryani',
      priceText: '$18.99',
      variantNote: 'Reg $18.99 · Family $42.99 · Bucket $82.99',
      description:
        'Tender goat and aged basmati layered with tangy sorrel leaves, slow-sealed over warm spices.',
      image: IMG_CROP_HANDI_BIRYANI,
      category: 'non-vegetarian' as CategoryId,
      item: findItem('nv-gongura-goat-dum'),
    },
    {
      kicker: 'KIDS SPECIALS',
      title: 'Cheese Dosa',
      priceText: '$6.99',
      variantNote: 'Mild · Kid-Approved Classic',
      description:
        'Mild, crispy golden rice-lentil crepe melted with cheddar cheese and gentle coconut chutney.',
      image: IMG_CROP_SAMBAR_TIFFIN,
      category: 'kids-specials' as CategoryId,
      item: findItem('kids-cheese-dosa'),
    },
  ];

  return (
    <section
      id="signature-highlights"
      aria-label="Signature highlights across every course"
      className={`relative z-10 w-full bg-[#FAF7F2] scroll-mt-36 ${
        variant === 'overlay'
          ? 'rounded-t-[28px] shadow-[0_-20px_40px_-10px_rgba(0,0,0,0.35)]'
          : ''
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-10 sm:py-12 border-b border-[#4A0E14]/12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 sm:mb-7">
          <SectionRevealHeading
            eyebrow="The Editorial Table"
            heading="Signature Highlights Across Every Course"
            eyebrowClassName="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]"
            headingClassName="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#4A0E14] tracking-tight [text-wrap:balance]"
          />
          <p className="text-xs sm:text-[13px] text-[#231F20]/75 max-w-md leading-relaxed">
            From stone-ground country chicken and stuffed baby brinjal to pearl-grain pulavs and
            crisp morning dosas, explore one defining dish from each chapter of our kitchen.
          </p>
        </div>

      {/* Balanced Flush 2-Column Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left Column: Royal Maroon Spotlight + Sculpted Rayalaseema Spice & Craft Heritage Card */}
        <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
          {/* Upper Left Tall Royal Maroon Feature Card */}
          <article className="group flex-1 bg-[#4A0E14] text-[#FAF7F2] rounded-xl overflow-hidden flex flex-col justify-between shadow-[0_18px_38px_-16px_rgba(74,14,20,0.45)] border border-[#C59B3E]/40 transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.025] hover:shadow-[0_24px_48px_-14px_rgba(20,4,6,0.58)] hover:border-[#C59B3E]">
            <div>
              <div className="h-44 sm:h-48 w-full overflow-hidden">
                <DishImage
                  src={dishPhotoUrl('spec-ragi-natukodi') ?? IMG_RAGI_SANGATI}
                  alt="Ragi Sangati with Natukodi"
                  className="w-full h-full"
                />
              </div>

              <div className="p-5 sm:p-6 pb-4">
                <div className="flex items-center justify-between gap-3 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
                  <span>RAYALASEEMA SPECIAL</span>
                  <span className="tabular-nums text-sm font-semibold text-[#FAF7F2]">
                    {formatUsd(spotlightItem.price)}
                  </span>
                </div>

                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#FAF7F2] leading-tight">
                  Ragi Sangati with Natukodi
                </h3>

                <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#FAF7F2]/85">
                  The undisputed heart of Rayalaseema home kitchens: velvety steamed finger-millet
                  balls served piping hot beside fiery stone-ground country chicken curry simmered
                  with roasted coriander, shallots, and curry leaves.
                </p>

                {/* Antique Gold Culinary Heritage Inset */}
                <div
                  data-testid="spotlight-heritage-inset"
                  className="relative mt-4 rounded-lg border border-[#C59B3E]/55 bg-[#36090D]/85 p-3.5"
                >
                  {/* Inner Double-Hairline Frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 rounded-[6px] border border-[#C59B3E]/25"
                  />

                  <div className="relative z-10 flex items-start gap-2.5">
                    {/* Subtle Temple-Pillar Line Emblem */}
                    <svg
                      width="24"
                      height="20"
                      viewBox="0 0 88 68"
                      fill="none"
                      aria-hidden="true"
                      className="text-[#C59B3E] shrink-0 mt-0.5"
                    >
                      <path
                        d="M37 8H51M33 13H55M24 19H64M16 24H72M20 24V54M68 24V54M44 24V54M15 24H25M15 54H25M63 24H73M63 54H73M39 54H49M10 58H78"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </svg>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#C59B3E]">
                        Tasting Notes
                      </p>
                      <p className="text-[11.5px] leading-snug text-[#FAF7F2]/90 font-medium">
                        Stone-Ground Finger Millet · Country Chicken · Roasted Coriander &amp; Curry
                        Leaf
                      </p>
                      <p className="pt-1 border-t border-[#C59B3E]/25 text-[10.5px] text-[#C59B3E]/95">
                        Chef&apos;s Pairing: House Tempered Buttermilk &amp; Onion Salad
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 sm:px-6 pb-5 pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#FAF7F2]/12">
              <button
                type="button"
                onClick={() => onJumpToCategory('rayalaseema-specials')}
                className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C59B3E] hover:text-[#FAF7F2] transition-colors cursor-pointer"
              >
                <span>Explore Dish</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onAddToCart(spotlightItem)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] group-hover:bg-[#C59B3E] text-[#4A0E14] group-hover:text-[#231F20] px-4 py-1.5 text-[10.5px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Order</span>
              </button>
            </div>
          </article>

          {/* Lower Left Sculpted Rayalaseema Spice & Craft Heritage Card (flush with bottom row) */}
          <aside
            data-testid="spice-craft-heritage-card"
            className="relative overflow-hidden rounded-xl bg-[#F5EFE6] border border-[#C59B3E]/70 p-5 flex flex-col justify-between shadow-xs"
          >
            {/* Double Antique Gold Hairline Rule */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#C59B3E]/35"
            />

            {/* Subtle Temple-Pillar Watermark */}
            <svg
              width="96"
              height="80"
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
              <div className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Rayalaseema Spice &amp; Craft Heritage</span>
              </div>
              <h3 className="mt-1.5 font-serif text-lg sm:text-xl font-semibold text-[#4A0E14] leading-snug">
                Stone-Ground Masalas &amp; Slow-Sealed Dum Craft
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#231F20]/80">
                Every morning our spice masters dry-roast whole Guntur chilies, black pepper, and
                coriander seeds on iron skillets before sealing aged basmati over copper dum.
              </p>
            </div>

            <div className="relative z-10 mt-3 pt-2.5 border-t border-[#C59B3E]/35 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14]">
              <span>Freshly Roasted Daily</span>
              <Link
                to="/#heritage"
                className="text-[#C59B3E] hover:text-[#4A0E14] transition-colors"
              >
                Our Lineage →
              </Link>
            </div>
          </aside>
        </div>

        {/* Right Column: ALL 6 Highlight Cards in Unified Horizontal Editorial Layout (2x3) */}
        <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 auto-rows-fr">
          {rightHighlightCards.map((card) => (
            <article
              key={card.title}
              data-testid="editorial-highlight-card"
              className="group min-w-0 bg-[#FAF7F2] rounded-xl border border-[#4A0E14]/14 overflow-hidden flex flex-col transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.025] hover:shadow-[0_20px_40px_-15px_rgba(74,14,20,0.22)] hover:border-[#C59B3E]"
            >
              {/* Left Thumbnail (cleanly framed, no independent zoom) */}
              <div className="relative w-full aspect-[16/10] overflow-hidden shrink-0 bg-[#1D080A]">
                <DishImage src={card.item.image} alt={card.title} className="w-full h-full" />
                <span className="absolute left-3 top-3 rounded-full bg-[#FAF7F2]/95 px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] uppercase text-[#4A0E14] shadow-sm">
                  {card.kicker}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#4A0E14]/90 px-2.5 py-1 text-xs font-semibold text-[#FAF7F2] tabular-nums shadow-sm">
                  {card.priceText}
                </span>
              </div>

              {/* Right Content */}
              <div className="flex-1 min-w-0 flex flex-col justify-between p-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#4A0E14] leading-snug">
                    {card.title}
                  </h3>

                  <p className="mt-0.5 text-[10px] font-medium text-[#4A0E14]/70 truncate">
                    {card.variantNote}
                  </p>

                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#231F20]/80 line-clamp-2">
                    {card.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#4A0E14]/10 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToCategory(card.category)}
                    className="text-[9.5px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14]/75 hover:text-[#4A0E14] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    View Section →
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCart(
                        card.item,
                        card.item.variants ? card.item.variants[0] : undefined
                      )
                    }
                    aria-label={`Add ${card.title} to order`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#4A0E14]/25 bg-[#F5F1E8] group-hover:bg-[#4A0E14] group-hover:text-[#FAF7F2] group-hover:border-[#4A0E14] text-[#4A0E14] px-2.5 py-1 text-[9.5px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
