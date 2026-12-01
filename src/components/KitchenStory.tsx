import { Flame, HeartHandshake, Wheat } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLenisScroll } from '../context/LenisContext';

const KITCHEN_IMAGE = '/assets/page2-kitchen.jpg';

const PROMISES = [
  {
    id: 'stone-ground',
    Icon: Wheat,
    title: 'Stone-Ground Masalas',
    text: 'Roasted and ground fresh every morning.',
  },
  {
    id: 'fresh-daily',
    Icon: Flame,
    title: 'Made Fresh Daily',
    text: 'Nothing frozen, nothing reheated.',
  },
  {
    id: 'family-recipes',
    Icon: HeartHandshake,
    title: 'Family Recipes',
    text: 'Passed down through Rayalaseema kitchens.',
  },
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const drawLine: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, ease: EASE } },
};

/**
 * Page 2 of the home page: "From Our Kitchen to Your Table".
 * Slides up over the pinned landing hero (curtain reveal), with a slow
 * zoom + parallax on the photo and a staggered text reveal.
 */
export function KitchenStory() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollTo } = useLenisScroll();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const photoScale = useTransform(scrollYProgress, [0, 0.5], [1.1, 1]);
  const photoY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  const motionProps = prefersReducedMotion
    ? { initial: 'show' as const, animate: 'show' as const }
    : {
        initial: 'hidden' as const,
        whileInView: 'show' as const,
        viewport: { once: true, amount: 0.35 },
      };

  return (
    <section
      ref={sectionRef}
      id="our-kitchen"
      aria-labelledby="our-kitchen-heading"
      className="relative z-10 -mt-px overflow-hidden rounded-t-[28px] bg-[#0F0A08] text-[#FAF7F2] shadow-[0_-20px_40px_-10px_rgba(0,0,0,0.35)] lg:flex lg:min-h-[clamp(560px,88svh,820px)] lg:items-center lg:justify-end"
    >
      {/* Photo: in normal flow (4:3) on small screens, full-bleed background on desktop */}
      <div className="relative aspect-[4/3] w-full overflow-hidden lg:absolute lg:inset-y-0 lg:left-0 lg:w-[58%] lg:aspect-auto 2xl:w-full">
        <motion.img
          src={KITCHEN_IMAGE}
          alt="A cook in food-safe gloves shaping fresh ragi sangati beside a copper pot of country-chicken curry"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[30%_center] lg:object-left"
          style={prefersReducedMotion ? undefined : { scale: photoScale, y: photoY }}
        />

        {/* Desktop: right-to-left darkening so the text side is always readable */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block bg-[linear-gradient(to_left,#0F0A08_0%,rgba(15,10,8,0.6)_18%,rgba(15,10,8,0)_42%)] 2xl:bg-[linear-gradient(to_left,#0F0A08_0%,rgba(15,10,8,0.94)_30%,rgba(15,10,8,0.75)_46%,rgba(15,10,8,0)_62%)]"
        />
        {/* Soft vignette top & bottom (all sizes) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(15,10,8,0.35)_0%,rgba(15,10,8,0)_22%,rgba(15,10,8,0)_70%,#0F0A08_100%)] lg:bg-[linear-gradient(to_bottom,rgba(15,10,8,0.45)_0%,rgba(15,10,8,0)_25%,rgba(15,10,8,0)_75%,rgba(15,10,8,0.6)_100%)]"
        />
      </div>

      {/* Text block: below the photo on small screens, right side on desktop */}
      <div className="relative lg:mr-[5%] lg:py-14 2xl:mr-[8%]">
        <motion.div
          {...motionProps}
          variants={container}
          className="mx-auto max-w-[520px] px-6 pb-14 pt-2 sm:px-8 lg:mx-0 lg:max-w-[38vw] lg:px-0 lg:py-0 2xl:max-w-[520px]"
        >
          <motion.p
            variants={fadeUp}
            className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#C59B3E]"
          >
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rotate-45 bg-[#C59B3E]" />
            Made by hand, every day
          </motion.p>

          <h2
            id="our-kitchen-heading"
            className="mt-4 font-serif text-4xl font-semibold leading-[1.1] xl:text-5xl"
          >
            <motion.span variants={fadeUp} className="block text-[#FAF7F2]">
              From Our Kitchen
            </motion.span>
            <motion.span variants={fadeUp} className="block text-[#D9AE55]">
              to Your Table
            </motion.span>
          </h2>

          <motion.p
            variants={fadeUp}
            className="mt-5 max-w-md text-[15px] leading-relaxed text-[#FAF7F2]/80"
          >
            Every ragi sangati is shaped by hand, every masala is stone-ground fresh, and every
            curry simmers slowly, just the way it has been made in Rayalaseema homes for
            generations.
          </motion.p>

          <ul className="mt-8 lg:mt-5 xl:mt-8">
            {PROMISES.map(({ id, Icon, title, text }, index) => (
              <motion.li key={id} variants={fadeUp} className="relative">
                {index > 0 && (
                  <motion.span
                    aria-hidden="true"
                    variants={drawLine}
                    className="absolute inset-x-0 top-0 block h-px origin-left bg-gradient-to-r from-[#C59B3E]/60 via-[#C59B3E]/25 to-transparent"
                  />
                )}
                <div className="flex items-start gap-4 py-4 lg:py-3 xl:py-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C59B3E]/60 text-[#D9AE55] shadow-[0_0_18px_-6px_rgba(217,174,85,0.6)]">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  </span>
                  <div>
                    <p className="font-serif text-lg font-semibold text-[#FAF7F2]">{title}</p>
                    <p className="mt-0.5 text-sm text-[#FAF7F2]/70">{text}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3 lg:mt-6 xl:mt-8">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E3B65A] to-[#C59B3E] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#231F20] shadow-[0_10px_30px_-12px_rgba(227,182,90,0.7)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3B65A]"
            >
              Explore the Menu <span aria-hidden="true">→</span>
            </Link>
            <button
              type="button"
              onClick={() => scrollTo('#heritage')}
              className="inline-flex items-center rounded-full border border-[#FAF7F2]/70 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors duration-300 hover:border-[#E3B65A] hover:text-[#E3B65A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3B65A]"
            >
              Our Heritage
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
