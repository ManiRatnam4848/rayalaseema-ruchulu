import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';

export function MenuHeaderBanner() {
  const prefersReducedMotion = useReducedMotion();
  const patternId = `menu-banner-kolam-${useId().replace(/:/g, '')}`;

  return (
    <section
      aria-label="Rayalaseema Ruchulu Food Menu"
      data-testid="menu-header-banner"
      className="relative w-full min-h-[260px] sm:min-h-[340px] bg-[#4A0E14] text-[#FAF7F2] overflow-hidden flex items-center"
    >
      {/* Subtle 8% opacity repeating gold temple/kolam diamond SVG pattern */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.08] text-[#C59B3E]"
      >
        <defs>
          <pattern id={patternId} width="76" height="76" patternUnits="userSpaceOnUse">
            <path
              d="M38 6 L70 38 L38 70 L6 38 Z M38 18 L58 38 L38 58 L18 38 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="38" cy="38" r="4" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle cx="38" cy="6" r="2" fill="currentColor" />
            <circle cx="70" cy="38" r="2" fill="currentColor" />
            <circle cx="38" cy="70" r="2" fill="currentColor" />
            <circle cx="6" cy="38" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      {/* Soft depth vignette for clean contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#2D070B]/60 via-transparent to-[#2D070B]/40"
      />

      {/* Left-aligned Editorial Heading */}
      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-4 sm:px-8 pt-8 pb-12 sm:py-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
          }
          className="max-w-3xl"
        >
          <p className="text-[11px] font-semibold tracking-[0.3em] uppercase text-[#D9AD4D]">
            ✦ THE RAYALASEEMA RUCHULU MENU
          </p>

          <h1 className="mt-3 font-serif font-semibold tracking-tight leading-[0.95] text-5xl sm:text-6xl lg:text-8xl">
            <span className="text-[#FAF7F2]">FOOD </span>
            <span className="text-[#D9AD4D]">MENU</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#FAF7F2]/85 max-w-2xl">
            Rayalaseema specials, Andhra classics, tandoor, biryanis and Indo-Chinese. Search,
            filter by diet and heat, and add any dish to your order.
          </p>
        </motion.div>
      </div>

      {/* Bottom Edge Decorative Gold Kolam Diamond & Dashed-Line Border Band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-[#36090D]/55 border-t border-[#C59B3E]/25 flex flex-col justify-center gap-1 px-4 sm:px-8"
      >
        <div className="w-full border-t border-dashed border-[#C59B3E]/45" />
        <div className="flex items-center justify-center gap-5 overflow-hidden text-[#D9AD4D]">
          {Array.from({ length: 14 }).map((_, idx) => (
            <svg
              key={idx}
              width="14"
              height="8"
              viewBox="0 0 14 8"
              fill="none"
              className="shrink-0 opacity-80"
            >
              <path d="M7 0.5 L13 4 L7 7.5 L1 4 Z" stroke="currentColor" strokeWidth="1" />
              <circle cx="7" cy="4" r="1.1" fill="currentColor" />
            </svg>
          ))}
        </div>
        <div className="w-full border-t border-dashed border-[#C59B3E]/45" />
      </div>
    </section>
  );
}
