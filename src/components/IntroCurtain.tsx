import { motion } from 'motion/react';
import { useEffect } from 'react';
import { RoyalCrestPlaqueFace } from './RoyalCrestPlaqueFace';

interface IntroCurtainProps {
  phase: 'reveal' | 'splitting';
  onSkip: () => void;
}

const TEMPLE_DOOR_EASE = [0.76, 0, 0.24, 1] as const;

export function IntroCurtain({ phase, onSkip }: IntroCurtainProps) {
  // Allow user to skip immediately on click, keypress, wheel, touchmove, or scroll
  useEffect(() => {
    const handleSkip = () => {
      onSkip();
    };

    window.addEventListener('pointerdown', handleSkip, { passive: true });
    window.addEventListener('keydown', handleSkip);
    window.addEventListener('wheel', handleSkip, { passive: true });
    window.addEventListener('touchmove', handleSkip, { passive: true });
    window.addEventListener('scroll', handleSkip, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleSkip);
      window.removeEventListener('keydown', handleSkip);
      window.removeEventListener('wheel', handleSkip);
      window.removeEventListener('touchmove', handleSkip);
      window.removeEventListener('scroll', handleSkip);
    };
  }, [onSkip]);

  const isSplitting = phase === 'splitting';

  return (
    <div
      data-testid="intro-curtain"
      data-intro-phase={phase}
      aria-hidden="true"
      className="fixed inset-0 z-[100] overflow-hidden cursor-pointer select-none"
    >
      {/* Left Temple Door Half */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isSplitting ? '-100%' : '0%' }}
        transition={{ duration: 0.9, ease: TEMPLE_DOOR_EASE }}
        className={`absolute inset-y-0 left-0 w-1/2 bg-[#1A0508] border-r transition-colors duration-150 will-change-transform ${
          isSplitting ? 'border-[#C59B3E]/75' : 'border-transparent'
        }`}
      />

      {/* Right Temple Door Half */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isSplitting ? '100%' : '0%' }}
        transition={{ duration: 0.9, ease: TEMPLE_DOOR_EASE }}
        className={`absolute inset-y-0 right-0 w-1/2 bg-[#1A0508] border-l transition-colors duration-150 will-change-transform ${
          isSplitting ? 'border-[#C59B3E]/75' : 'border-transparent'
        }`}
      />

      {/* Centered Plaque + 120px Gold Line during initial 0.0s–0.6s reveal */}
      <div className="pointer-events-none relative z-10 w-full h-full flex flex-col items-center justify-center">
        {!isSplitting && (
          <motion.div
            layoutId="royal-crest-plaque"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center w-[130px] h-[104px] sm:w-[190px] sm:h-[150px] will-change-transform"
          >
            <RoyalCrestPlaqueFace frameOpacity={1} frameDuration={0} />
          </motion.div>
        )}

        {/* Thin 120px gold line drawing in under the plaque */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={
            isSplitting
              ? { scaleX: 1, opacity: 0 }
              : { scaleX: 1, opacity: 1 }
          }
          transition={
            isSplitting
              ? { duration: 0.22, ease: 'easeOut' }
              : { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
          }
          className="mt-5 h-[1.5px] w-[120px] bg-[#C59B3E] shadow-[0_0_8px_rgba(197,155,62,0.45)] origin-center will-change-transform"
        />
      </div>
    </div>
  );
}
