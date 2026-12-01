import { motion, useReducedMotion, type MotionValue } from 'motion/react';
import { useId } from 'react';

interface GoldFiligreeCornerProps {
  position: 'top-left' | 'bottom-left';
  scrollOpacity?: MotionValue<number>;
  entranceReady?: boolean;
  entranceDelay?: number;
  className?: string;
}

const EASE_DRAW = [0.22, 1, 0.36, 1] as const;

/**
 * Symmetrical upper-triangle filigree paths (mirrored across x = y in the SVG)
 * creating dense South Indian kolam / temple-engraving scrollwork.
 */
const PRIMARY_HALF_PATHS = [
  // Corner inner C-scroll spiral
  'M 16 12 C 26 15 36 17 44 22 C 52 27 54 36 47 40 C 42 43 36 39 38 33 C 39 29 44 29 45 33',
  // Grand sweeping paisley (kairi) wing
  'M 44 22 C 62 15 92 16 112 26 C 122 31 124 41 114 47 C 103 53 93 47 96 38 C 98 33 104 33 105 38',
  // Mid-arch lotus scroll volute
  'M 116 39 C 126 46 124 62 110 68 C 99 73 88 67 91 58 C 93 52 100 53 101 59',
  // Secondary interlocking scroll near central medallion
  'M 98 68 C 110 71 114 82 104 89 C 96 94 87 89 89 81 C 91 76 96 77 97 81',
] as const;

const DETAIL_HALF_PATHS = [
  // Inner concentric paisley rib
  'M 54 24 C 70 19 92 21 106 29 C 113 33 113 39 107 42',
  // Fine paisley internal veins & teardrop bud
  'M 64 25 C 74 23 86 25 94 31',
  'M 58 30 C 70 29 82 32 89 39',
  'M 73 27 C 77 26 81 28 80 31 C 77 32 73 30 73 27 Z',
  // Acanthus triple-leaf sprig between paisley & crest
  'M 82 42 C 92 43 102 49 107 58',
  'M 86 47 C 94 50 100 56 102 63',
  'M 78 50 C 85 55 89 62 90 69',
  // Outer scalloped lace edge along diagonal rim
  'M 118 32 C 127 33 132 42 126 50 C 132 56 128 67 118 70 C 122 77 116 86 107 87',
  // Secondary inner C-tendril cradling medallion
  'M 32 23 C 42 25 50 31 55 39',
  'M 25 18 C 33 21 38 26 40 32',
] as const;

const VINE_HALF_PATHS = [
  // Primary border vine spiral tapering outward
  'M 114 14 C 126 14 134 25 144 25 C 154 25 159 17 153 14 C 149 12 146 16 149 19',
  // Continuation vine scroll
  'M 140 13 C 152 13 162 21 171 21 C 178 21 181 15 176 13 C 173 12 171 15 174 17',
  // Final delicate leaf curl toward tip
  'M 168 12 C 177 12 185 16 192 14 C 196 13 197 10 194 9',
  // Fine border leaf sprigs
  'M 42 13 C 50 15 57 14 63 12',
  'M 122 16 C 128 21 134 21 138 17',
  'M 156 14 C 162 18 167 18 170 15',
  'M 181 12 C 185 15 189 14 191 12',
] as const;

const GRANULATION_DOTS: ReadonlyArray<{ cx: number; cy: number; r: number }> = [
  { cx: 64, cy: 18, r: 1.2 },
  { cx: 119, cy: 21, r: 1.3 },
  { cx: 134, cy: 30, r: 1.2 },
  { cx: 161, cy: 18, r: 1.1 },
  { cx: 108, cy: 49, r: 1.25 },
  { cx: 120, cy: 58, r: 1.2 },
  { cx: 102, cy: 76, r: 1.15 },
];

export function GoldFiligreeCorner({
  position,
  scrollOpacity,
  entranceReady = true,
  entranceDelay = 0,
  className = '',
}: GoldFiligreeCornerProps) {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const gradId = `gold-filigree-stroke-${uid}`;
  const tipGlowId = `gold-filigree-tip-${uid}`;
  const isBottom = position === 'bottom-left';

  const makeDrawProps = (delay: number, duration = 1.6) => {
    if (prefersReducedMotion) return {};
    const totalDelay = entranceDelay + delay;
    return {
      initial: { pathLength: 0, opacity: 0 },
      animate: entranceReady
        ? { pathLength: 1, opacity: 1 }
        : { pathLength: 0, opacity: 0 },
      transition: entranceReady
        ? {
            pathLength: { duration, delay: totalDelay, ease: EASE_DRAW },
            opacity: { duration: 0.35, delay: totalDelay },
          }
        : { duration: 0 },
    };
  };

  const renderHalfOrnament = () => (
    <>
      {PRIMARY_HALF_PATHS.map((d, idx) => (
        <motion.path
          key={`p-${idx}`}
          d={d}
          stroke={`url(#${gradId})`}
          strokeWidth={1.05}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...makeDrawProps(0.16 + idx * 0.06, 1.55)}
        />
      ))}
      {DETAIL_HALF_PATHS.map((d, idx) => (
        <motion.path
          key={`d-${idx}`}
          d={d}
          stroke={`url(#${gradId})`}
          strokeWidth={0.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...makeDrawProps(0.32 + idx * 0.04, 1.45)}
        />
      ))}
      {VINE_HALF_PATHS.map((d, idx) => (
        <motion.path
          key={`v-${idx}`}
          d={d}
          stroke={`url(#${gradId})`}
          strokeWidth={0.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...makeDrawProps(0.45 + idx * 0.05, 1.4)}
        />
      ))}
      {GRANULATION_DOTS.map((dot, idx) => (
        <motion.circle
          key={`g-${idx}`}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.r}
          fill={`url(#${gradId})`}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.4 }}
          animate={
            prefersReducedMotion || entranceReady
              ? { opacity: 0.9, scale: 1 }
              : { opacity: 0, scale: 0.4 }
          }
          transition={
            prefersReducedMotion || !entranceReady
              ? { duration: 0 }
              : { duration: 0.4, delay: entranceDelay + 0.9 + idx * 0.04 }
          }
        />
      ))}
    </>
  );

  return (
    <motion.div
      aria-hidden="true"
      data-testid={`hero-filigree-${position}`}
      className={`pointer-events-none select-none ${className}`}
      style={prefersReducedMotion || !scrollOpacity ? undefined : { opacity: scrollOpacity }}
    >
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="w-full h-full overflow-visible"
        style={{
          opacity: 0.9,
          transform: isBottom ? 'scaleY(-1)' : undefined,
          filter: 'drop-shadow(0 0 4px rgba(227, 182, 90, 0.3))',
        }}
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="6"
            y1="6"
            x2="208"
            y2="208"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F3D58A" />
            <stop offset="52%" stopColor="#D9AE55" />
            <stop offset="100%" stopColor="#A9802F" />
          </linearGradient>

          <radialGradient id={tipGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF9E6" stopOpacity="1" />
            <stop offset="32%" stopColor="#F3D58A" stopOpacity="0.92" />
            <stop offset="68%" stopColor="#D9AE55" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#A9802F" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer & Inner Double Gold Border Lines converging to sharp tapered tips */}
        <motion.path
          d="M 6 6 H 178 C 190 6 200 7 208 8.5"
          stroke={`url(#${gradId})`}
          strokeWidth={1.05}
          strokeLinecap="round"
          {...makeDrawProps(0, 1.6)}
        />
        <motion.path
          d="M 12 12 H 176 C 188 12 199 10 208 8.5"
          stroke={`url(#${gradId})`}
          strokeWidth={0.85}
          strokeLinecap="round"
          {...makeDrawProps(0.1, 1.55)}
        />
        <motion.path
          d="M 6 6 V 178 C 6 190 7 200 8.5 208"
          stroke={`url(#${gradId})`}
          strokeWidth={1.05}
          strokeLinecap="round"
          {...makeDrawProps(0, 1.6)}
        />
        <motion.path
          d="M 12 12 V 176 C 12 188 10 199 8.5 208"
          stroke={`url(#${gradId})`}
          strokeWidth={0.85}
          strokeLinecap="round"
          {...makeDrawProps(0.1, 1.55)}
        />

        {/* Corner framing miter & jewel */}
        <motion.path
          d="M 6 12 H 12 V 6"
          stroke={`url(#${gradId})`}
          strokeWidth={0.8}
          {...makeDrawProps(0.05, 0.8)}
        />
        <circle cx="9" cy="9" r="1.15" fill="#F3D58A" />

        {/* Central Diagonal Lotus & Kolam Medallion */}
        <motion.path
          d="M 14 14 C 24 14 34 22 36 36 C 22 34 14 24 14 14 Z"
          stroke={`url(#${gradId})`}
          strokeWidth={0.95}
          strokeLinejoin="round"
          {...makeDrawProps(0.14, 1.35)}
        />
        <motion.path
          d="M 17 17 C 24 19 29 24 31 31 C 24 29 19 24 17 17 Z"
          stroke={`url(#${gradId})`}
          strokeWidth={0.75}
          strokeLinejoin="round"
          {...makeDrawProps(0.24, 1.2)}
        />
        <circle cx="23" cy="23" r="1.2" fill="#F3D58A" />

        <motion.path
          d="M 42 42 C 56 34 74 44 86 64 C 92 75 94 86 94 94 C 86 94 75 92 64 86 C 44 74 34 56 42 42 Z"
          stroke={`url(#${gradId})`}
          strokeWidth={1.05}
          strokeLinejoin="round"
          {...makeDrawProps(0.2, 1.6)}
        />
        <motion.path
          d="M 48 48 C 58 43 70 50 78 64 C 83 72 85 80 85 85 C 80 85 72 83 64 78 C 50 70 43 58 48 48 Z"
          stroke={`url(#${gradId})`}
          strokeWidth={0.85}
          strokeLinejoin="round"
          {...makeDrawProps(0.32, 1.5)}
        />
        <motion.path
          d="M 55 55 C 62 53 69 58 74 66 C 77 71 78 75 78 78 C 75 78 71 77 66 74 C 58 69 53 62 55 55 Z"
          stroke={`url(#${gradId})`}
          strokeWidth={0.75}
          strokeLinejoin="round"
          {...makeDrawProps(0.42, 1.35)}
        />
        <motion.path
          d="M 94 94 C 98 92 104 98 110 110 C 98 104 92 98 94 94 Z"
          stroke={`url(#${gradId})`}
          strokeWidth={0.95}
          strokeLinejoin="round"
          {...makeDrawProps(0.48, 1.25)}
        />
        <motion.path
          d="M 61 61 L 68 68 M 58 66 C 63 63 67 67 66 71"
          stroke={`url(#${gradId})`}
          strokeWidth={0.75}
          strokeLinecap="round"
          {...makeDrawProps(0.5, 1.1)}
        />
        <circle cx="65" cy="65" r="1.45" fill="#F3D58A" />
        <circle cx="114" cy="114" r="1.35" fill="#F3D58A" />

        {/* Upper-Half Filigree Scrollwork + Exact Diagonal Reflection */}
        <g>{renderHalfOrnament()}</g>
        <g transform="matrix(0 1 1 0 0 0)">{renderHalfOrnament()}</g>

        {/* Softly Pulsing Tip Light Orbs (lamp-light shimmer at both tapered tips) */}
        <motion.g
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.85 }
              : entranceReady
                ? { opacity: [0.45, 0.95, 0.45] }
                : { opacity: 0 }
          }
          transition={
            prefersReducedMotion || !entranceReady
              ? { duration: 0 }
              : { duration: 3, repeat: Infinity, ease: 'easeInOut', delay: entranceDelay + 1.1 }
          }
        >
          <circle cx="208" cy="8.5" r="9" fill={`url(#${tipGlowId})`} />
          <circle cx="208" cy="8.5" r="2.1" fill="#FFF7DC" />
        </motion.g>

        <motion.g
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.85 }
              : entranceReady
                ? { opacity: [0.45, 0.95, 0.45] }
                : { opacity: 0 }
          }
          transition={
            prefersReducedMotion || !entranceReady
              ? { duration: 0 }
              : { duration: 3, repeat: Infinity, ease: 'easeInOut', delay: entranceDelay + 2.1 }
          }
        >
          <circle cx="8.5" cy="208" r="9" fill={`url(#${tipGlowId})`} />
          <circle cx="8.5" cy="208" r="2.1" fill="#FFF7DC" />
        </motion.g>
      </svg>
    </motion.div>
  );
}
