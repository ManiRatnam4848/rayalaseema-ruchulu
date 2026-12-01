import { Flame, Soup, Sparkles, Wheat } from 'lucide-react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { SectionRevealHeading } from './SectionRevealHeading';

interface CraftCardSpec {
  id: string;
  title: string;
  description: string;
  Icon: typeof Sparkles;
}

const CRAFT_CARDS: readonly CraftCardSpec[] = [
  {
    id: 'stone-ground-masalas',
    title: 'Stone-Ground Masalas',
    description:
      'Whole coriander, black pepper, and spices dry-roasted and ground fresh every morning.',
    Icon: Sparkles,
  },
  {
    id: 'fiery-guntur-chilies',
    title: 'Fiery Guntur Chilies',
    description:
      'The famous sun-cured red chilies from Andhra soil that give our dishes their signature heat.',
    Icon: Flame,
  },
  {
    id: 'slow-dum-cooking',
    title: 'Slow Dum Cooking',
    description:
      'Aged basmati biryanis sealed gently with dough and slow-cooked inside heavy copper handis.',
    Icon: Soup,
  },
  {
    id: 'millet-country-chicken',
    title: 'Millet & Country Chicken',
    description:
      'Wholesome ragi, jowar, and rustic natukodi prepared as the true, nourishing taste of the land.',
    Icon: Wheat,
  },
];

interface CountUpValueProps {
  target: number;
  suffix?: string;
}

function CountUpValue({ target, suffix = '' }: CountUpValueProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState<number>(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(target);
      return;
    }
    if (!isInView) return;

    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [isInView, prefersReducedMotion, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue}
      {suffix}
    </span>
  );
}

export function HeritageKitchenSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="kitchen-craft"
      aria-label="The Rayalaseema Kitchen"
      className="relative z-10 bg-[#4A0E14] text-[#FAF7F2] border-y border-[#C59B3E]/40 py-16 sm:py-24 scroll-mt-24"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <SectionRevealHeading
            eyebrow="HOW WE COOK"
            heading="The Rayalaseema Kitchen"
            eyebrowClassName="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]"
            headingClassName="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#FAF7F2] leading-tight"
          />
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.6, delay: 0.1, ease: 'easeOut' }}
            className="mt-3 text-sm sm:text-base text-[#FAF7F2]/85 leading-relaxed"
          >
            Every plate is made the slow, traditional way, the way our grandmothers cooked.
          </motion.p>
        </div>

        {/* 4 Dark-Glass Craft Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CRAFT_CARDS.map((card, idx) => {
            const IconComponent = card.Icon;
            return (
              <motion.article
                key={card.id}
                data-testid={`kitchen-craft-${card.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.6,
                  delay: prefersReducedMotion ? 0 : idx * 0.08,
                  ease: 'easeOut',
                }}
                className="group rounded-2xl border border-[#C59B3E]/35 hover:border-[#C59B3E]/80 bg-[rgba(255,255,255,0.04)] p-6 sm:p-7 transition-all duration-300"
              >
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#C59B3E]/35 bg-[#C59B3E]/10 text-[#C59B3E] group-hover:text-[#E3B65A] group-hover:border-[#E3B65A]/75 group-hover:shadow-[0_0_18px_rgba(227,182,90,0.35)] transition-all duration-300">
                  <IconComponent className="w-5 h-5" strokeWidth={1.5} />
                </div>

                <h3 className="mt-5 font-serif text-xl font-semibold text-[#FAF7F2]">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#FAF7F2]/80 line-clamp-2">
                  {card.description}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* Wide Count-Up Milestones Strip */}
        <div
          data-testid="kitchen-stats-strip"
          className="mt-10 sm:mt-12 rounded-2xl border border-[#C59B3E]/35 bg-[rgba(255,255,255,0.04)] px-6 py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-[#C59B3E]/25 text-center"
        >
          <div className="pt-2 sm:pt-0">
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#E3B65A]">
              <CountUpValue target={15} />
            </p>
            <p className="mt-1 text-xs font-semibold tracking-[0.16em] uppercase text-[#FAF7F2]/85">
              Signature Specials
            </p>
          </div>

          <div className="pt-5 sm:pt-0">
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#E3B65A]">
              <CountUpValue target={100} suffix="+" />
            </p>
            <p className="mt-1 text-xs font-semibold tracking-[0.16em] uppercase text-[#FAF7F2]/85">
              Dishes
            </p>
          </div>

          <div className="pt-5 sm:pt-0">
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#E3B65A]">
              <CountUpValue target={100} suffix="%" />
            </p>
            <p className="mt-1 text-xs font-semibold tracking-[0.16em] uppercase text-[#FAF7F2]/85">
              Made Fresh Daily
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
