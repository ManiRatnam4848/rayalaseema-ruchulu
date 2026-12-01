import { motion, type MotionValue } from 'motion/react';
import { useId } from 'react';
import { LOGO_IMAGE_PATH } from '../data/menuData';

interface RoyalCrestPlaqueFaceProps {
  /** Opacity of the decorative temple-arch frame (fades to 0 when navbar becomes solid) */
  frameOpacity?: number | MotionValue<number>;
  frameDuration?: number;
}

export function RoyalCrestPlaqueFace({
  frameOpacity = 1,
  frameDuration = 0.4,
}: RoyalCrestPlaqueFaceProps) {
  const uid = useId().replace(/:/g, '');
  const ivoryGradId = `crest-plaque-ivory-${uid}`;

  return (
    <>
      {/* Temple-Arch Ivory Plaque Frame + Double Gold Border + Arch Ornament */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={typeof frameOpacity === 'number' ? { opacity: frameOpacity } : undefined}
        transition={{ duration: frameDuration, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: typeof frameOpacity === 'number' ? undefined : frameOpacity,
          filter: 'drop-shadow(0 18px 28px rgba(0, 0, 0, 0.52))',
        }}
      >
        <svg
          viewBox="0 0 190 150"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient
              id={ivoryGradId}
              x1="0"
              y1="0"
              x2="0"
              y2="150"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FAF7F2" />
              <stop offset="100%" stopColor="#F3ECE0" />
            </linearGradient>
          </defs>

          {/* Flat-top temple-arch plaque silhouette with 2px antique gold border */}
          <path
            d="M 1 0 H 189 V 96 C 189 121 142 135 95 147 C 48 135 1 121 1 96 Z"
            fill={`url(#${ivoryGradId})`}
            stroke="#C59B3E"
            strokeWidth="2"
          />

          {/* Thin inner antique-gold hairline (double border) */}
          <path
            d="M 7 1 H 183 V 94 C 183 116 139 129 95 140 C 51 129 7 116 7 94 Z"
            stroke="#C59B3E"
            strokeWidth="0.9"
            strokeOpacity="0.6"
          />

          {/* Gold diamond lotus-dot ornament at the bottom arch point */}
          <path d="M 95 137.5 L 100 142.5 L 95 147.5 L 90 142.5 Z" fill="#C59B3E" />
          <circle cx="95" cy="142.5" r="1.4" fill="#FAF7F2" />
        </svg>
      </motion.div>

      {/* Original Unmodified Brand Logo */}
      <img
        src={LOGO_IMAGE_PATH}
        alt="Rayalaseema Ruchulu — Authentic Telugu Cuisine"
        referrerPolicy="no-referrer"
        className="relative z-10 h-[76px] sm:h-[120px] w-auto object-contain select-none -mt-2 sm:-mt-2.5"
      />
    </>
  );
}
