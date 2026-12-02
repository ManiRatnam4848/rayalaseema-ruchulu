import { useSiteData } from '../context/SiteDataContext';
import { getTodayHoursLabel } from '../data/siteData';
import { Clock, MapPin, Phone } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { DishSteam } from './DishSteam';
import { GoldFiligreeCorner } from './GoldFiligreeCorner';

interface LandingHeroProps {
  onOrderOnline?: () => void;
  entranceReady?: boolean;
  entranceDelay?: number;
}

const RAYALASEEMA_LETTERS = 'Rayalaseema'.split('');
const EASE_OUT_CINEMATIC = [0.22, 1, 0.36, 1] as const;

export function LandingHero({
  entranceReady = true,
  entranceDelay = 0,
  onOrderOnline,
}: LandingHeroProps) {
  const siteData = useSiteData();
  const { info } = siteData;
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const heroWrapperRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroWrapperRef,
    offset: ['start start', 'end end'],
  });

  // Page 1 -> Page 2 curtain reveal transforms (GPU-composited transforms, opacity & filter)
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const heroDimOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.5]);

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const line1ParallaxY = useTransform(scrollYProgress, [0, 1], [0, 18]);
  const line2ParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const headlineTracking = useTransform(scrollYProgress, [0, 1], ['0em', '0.06em']);
  const headlineFilter = useTransform(scrollYProgress, [0, 1], ['blur(0px)', 'blur(6px)']);

  const steamOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  const infoBarY = useTransform(scrollYProgress, [0, 0.65], [0, 64]);
  const infoBarOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const heroContent = (
    <>
      {/* Background photograph with object-position anchored on the copper bowl */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <motion.div
          className="w-full h-full will-change-transform"
          style={prefersReducedMotion ? undefined : { scale: bgScale, y: bgY }}
        >
          <motion.img
            src="/assets/landing-hero-chicken.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover will-change-transform"
            style={{ objectPosition: '73% 42%' }}
            initial={
              prefersReducedMotion
                ? false
                : { scale: 1.15, filter: 'brightness(0.3)' }
            }
            animate={
              prefersReducedMotion || entranceReady
                ? { scale: 1, filter: 'brightness(1)' }
                : { scale: 1.15, filter: 'brightness(0.3)' }
            }
            transition={
              prefersReducedMotion || !entranceReady
                ? { duration: 0 }
                : { duration: 1.6, delay: entranceDelay, ease: EASE_OUT_CINEMATIC }
            }
          />
        </motion.div>
        {/* Left-to-right cinematic dark scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A0508]/92 via-[#2D080C]/60 to-transparent" />
        {/* Soft dark vignette along the bottom */}
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#140305]/80 via-[#1A0508]/25 to-transparent" />
      </div>

      {/* Realistic Rising Steam anchored to copper bowl top (fades in last over 1.2s) */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute z-10"
          style={{
            left: '73%',
            top: '42%',
            transform: 'translate(-50%, -100%)',
            width: '360px',
            height: '440px',
            mixBlendMode: 'screen',
            opacity: steamOpacity,
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={entranceReady ? { opacity: 1 } : { opacity: 0 }}
            transition={
              entranceReady
                ? { duration: 1.2, delay: entranceDelay + 1.15, ease: 'easeOut' }
                : { duration: 0 }
            }
          >
            <DishSteam />
          </motion.div>
        </motion.div>
      )}

      {/* Ornate Antique-Gold Kolam Filigree Corners (hidden < 1024px; 140px at 1024-1279px, 170px at >=1280px) */}
      <GoldFiligreeCorner
        position="top-left"
        scrollOpacity={headlineOpacity}
        entranceReady={entranceReady}
        entranceDelay={entranceDelay + 0.35}
        className="hidden lg:block absolute top-[88px] left-6 w-[140px] h-[140px] xl:w-[170px] xl:h-[170px] z-20"
      />
      <GoldFiligreeCorner
        position="bottom-left"
        scrollOpacity={headlineOpacity}
        entranceReady={entranceReady}
        entranceDelay={entranceDelay + 0.35}
        className="hidden lg:block absolute bottom-[68px] left-6 w-[140px] h-[140px] xl:w-[170px] xl:h-[170px] z-20"
      />

      {/* Left-Aligned Hero Content (32px clear of corners; >= 48px below plaque bottom; centered above info strip) */}
      <div className="relative z-20 flex-1 min-h-0 flex flex-col w-full px-6 lg:pl-[196px] xl:pl-[226px] lg:pr-12 pt-[152px] sm:pt-[198px] pb-6">
        <div className="my-auto w-full">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    y: headlineY,
                    opacity: headlineOpacity,
                    letterSpacing: headlineTracking,
                    filter: headlineFilter,
                  }
            }
          >
            <h1 className="font-serif font-semibold tracking-tight lg:max-w-[620px]">
              <motion.span
                className="block text-3xl sm:text-4xl lg:text-5xl text-[#FAF7F2] leading-[1.12]"
                style={prefersReducedMotion ? undefined : { y: line1ParallaxY }}
              >
                <motion.span
                  className="block will-change-transform"
                  initial={prefersReducedMotion ? false : { y: 30, opacity: 0 }}
                  animate={
                    prefersReducedMotion || entranceReady
                      ? { y: 0, opacity: 1 }
                      : { y: 30, opacity: 0 }
                  }
                  transition={
                    prefersReducedMotion || !entranceReady
                      ? { duration: 0 }
                      : { duration: 0.7, delay: entranceDelay + 0.12, ease: EASE_OUT_CINEMATIC }
                  }
                >
                  Authentic Flavors of
                </motion.span>
              </motion.span>

              <motion.span
                className="block mt-1 text-5xl sm:text-6xl lg:text-7xl text-[#D9AD4D] leading-[1.0]"
                style={prefersReducedMotion ? undefined : { y: line2ParallaxY }}
              >
                <span className="relative inline-block">
                  <span className="sr-only">Rayalaseema</span>
                  <span aria-hidden="true" className="inline-block">
                    {RAYALASEEMA_LETTERS.map((letter, idx) => (
                      <motion.span
                        key={`ray-letter-${idx}`}
                        className="inline-block will-change-transform"
                        initial={
                          prefersReducedMotion
                            ? false
                            : { y: 40, opacity: 0, filter: 'blur(6px)' }
                        }
                        animate={
                          prefersReducedMotion || entranceReady
                            ? { y: 0, opacity: 1, filter: 'blur(0px)' }
                            : { y: 40, opacity: 0, filter: 'blur(6px)' }
                        }
                        transition={
                          prefersReducedMotion || !entranceReady
                            ? { duration: 0 }
                            : {
                                duration: 0.55,
                                delay: entranceDelay + 0.24 + idx * 0.04,
                                ease: EASE_OUT_CINEMATIC,
                              }
                        }
                      >
                        {letter}
                      </motion.span>
                    ))}
                  </span>

                  {/* Single soft left-to-right light shine sweep across the gold title */}
                  {!prefersReducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute inset-0 inline-block"
                      style={{
                        backgroundImage:
                          'linear-gradient(110deg, transparent 30%, rgba(255, 250, 224, 0.92) 48%, rgba(255, 232, 160, 0.72) 53%, transparent 70%)',
                        backgroundSize: '250% 100%',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                      }}
                      initial={{ backgroundPosition: '100% 0%', opacity: 0 }}
                      animate={
                        entranceReady
                          ? {
                              backgroundPosition: ['100% 0%', '0% 0%'],
                              opacity: [0, 1, 1, 0],
                            }
                          : { backgroundPosition: '100% 0%', opacity: 0 }
                      }
                      transition={
                        entranceReady
                          ? {
                              duration: 1.2,
                              delay: entranceDelay + 0.95,
                              times: [0, 0.15, 0.85, 1],
                              ease: 'easeInOut',
                            }
                          : { duration: 0 }
                      }
                    >
                      Rayalaseema
                    </motion.span>
                  )}
                </span>
              </motion.span>
            </h1>

            <motion.p
              initial={prefersReducedMotion ? false : { y: 20, opacity: 0 }}
              animate={
                prefersReducedMotion || entranceReady
                  ? { y: 0, opacity: 1 }
                  : { y: 20, opacity: 0 }
              }
              transition={
                prefersReducedMotion || !entranceReady
                  ? { duration: 0 }
                  : { duration: 0.6, delay: entranceDelay + 0.62, ease: EASE_OUT_CINEMATIC }
              }
              className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-[17px] text-[#FAF7F2]/85 leading-relaxed max-w-xl will-change-transform"
            >
              Experience the fiery, rich and traditional Telugu cuisine at Rayalaseema Ruchulu.
            </motion.p>

            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
              <motion.button
                type="button"
                onClick={() => (onOrderOnline ? onOrderOnline() : navigate('/menu'))}
                initial={
                  prefersReducedMotion
                    ? false
                    : { y: 20, opacity: 0, boxShadow: '0 0 0px rgba(227, 182, 90, 0)' }
                }
                animate={
                  prefersReducedMotion
                    ? undefined
                    : entranceReady
                      ? {
                          y: 0,
                          opacity: 1,
                          boxShadow: [
                            '0 0 0px rgba(227, 182, 90, 0)',
                            '0 0 24px rgba(227, 182, 90, 0.6)',
                            '0 0 0px rgba(227, 182, 90, 0)',
                          ],
                        }
                      : { y: 20, opacity: 0, boxShadow: '0 0 0px rgba(227, 182, 90, 0)' }
                }
                transition={
                  prefersReducedMotion || !entranceReady
                    ? { duration: 0 }
                    : {
                        y: { duration: 0.55, delay: entranceDelay + 0.74, ease: EASE_OUT_CINEMATIC },
                        opacity: { duration: 0.55, delay: entranceDelay + 0.74, ease: EASE_OUT_CINEMATIC },
                        boxShadow: {
                          duration: 0.95,
                          delay: entranceDelay + 0.85,
                          times: [0, 0.45, 1],
                          ease: 'easeInOut',
                        },
                      }
                }
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#E3B65A] to-[#C59B3E] hover:from-[#ECC36E] hover:to-[#CFA446] text-[#231F20] px-7 py-3 text-[11px] font-bold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FAF7F2] will-change-transform"
              >
                Order Online →
              </motion.button>

              <motion.button
                type="button"
                onClick={() => navigate('/menu')}
                initial={prefersReducedMotion ? false : { y: 20, opacity: 0 }}
                animate={
                  prefersReducedMotion || entranceReady
                    ? { y: 0, opacity: 1 }
                    : { y: 20, opacity: 0 }
                }
                transition={
                  prefersReducedMotion || !entranceReady
                    ? { duration: 0 }
                    : { duration: 0.55, delay: entranceDelay + 0.86, ease: EASE_OUT_CINEMATIC }
                }
                className="inline-flex items-center justify-center rounded-full border border-[#FAF7F2] hover:border-[#E3B65A] text-[#FAF7F2] hover:text-[#E3B65A] bg-[#1A0508]/35 hover:bg-[#1A0508]/65 px-7 py-3 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E3B65A] will-change-transform"
              >
                View Menu
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Slim Translucent Dark-Glass Info Strip */}
      <motion.div
        data-testid="hero-gold-info-bar"
        className="relative z-20 w-full h-[44px] shrink-0 overflow-hidden"
        style={prefersReducedMotion ? undefined : { y: infoBarY, opacity: infoBarOpacity }}
      >
        <motion.div
          initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
          animate={
            prefersReducedMotion || entranceReady
              ? { y: '0%', opacity: 1 }
              : { y: '100%', opacity: 0 }
          }
          transition={
            prefersReducedMotion || !entranceReady
              ? { duration: 0 }
              : { duration: 0.6, delay: entranceDelay + 0.72, ease: EASE_OUT_CINEMATIC }
          }
          className="w-full h-full bg-[rgba(20,5,8,0.55)] backdrop-blur-sm border-t border-[#C59B3E]/50 flex items-center justify-center px-3 sm:px-6 will-change-transform"
        >
          {/* Desktop / Tablet (>= 768px): Single centered line with 3 items & gold dots */}
          <div className="hidden md:flex items-center justify-center gap-2.5 lg:gap-4 text-[#FAF7F2]/85 text-[11px] lg:text-[12px] tracking-[0.04em] lg:tracking-[0.08em] whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C59B3E] shrink-0" strokeWidth={1.8} />
              <span>{info.hours}</span>
            </span>

            <span aria-hidden="true" className="text-[#C59B3E]">
              ·
            </span>

            <a
              href={info.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#E3B65A] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C59B3E] shrink-0" strokeWidth={1.8} />
              <span>{info.address}</span>
            </a>

            <span aria-hidden="true" className="text-[#C59B3E]">
              ·
            </span>

            <a
              href={info.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-[#E3B65A] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#C59B3E] shrink-0" strokeWidth={1.8} />
              <span>{info.phone}</span>
            </a>
          </div>

          {/* Mobile (< 768px): Two compact items on one line (hours + tap-to-call phone) */}
          <div className="flex md:hidden items-center justify-center gap-2 text-[#FAF7F2]/85 text-[11px] tracking-[0.03em] whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-[#C59B3E] shrink-0" strokeWidth={1.8} />
              <span>{getTodayHoursLabel(siteData)}</span>
            </span>

            <span aria-hidden="true" className="text-[#C59B3E]">
              ·
            </span>

            <a
              href={info.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-[#E3B65A] transition-colors tabular-nums"
            >
              <Phone className="w-3 h-3 text-[#C59B3E] shrink-0" strokeWidth={1.8} />
              <span>{info.phone}</span>
            </a>
          </div>
        </motion.div>
      </motion.div>
    </>
  );

  if (prefersReducedMotion) {
    return (
      <section
        id="hero"
        aria-label="Welcome to Rayalaseema Ruchulu"
        className="relative h-[100svh] bg-[#1A0508] overflow-hidden flex flex-col justify-between"
      >
        {heroContent}
      </section>
    );
  }

  return (
    <div
      ref={heroWrapperRef}
      id="hero"
      className="relative z-0 h-[200svh] -mb-[100svh]"
    >
      <section
        aria-label="Welcome to Rayalaseema Ruchulu"
        className="sticky top-0 h-[100svh] bg-[#1A0508] overflow-hidden"
      >
        <motion.div
          style={{ scale: heroScale }}
          className="relative w-full h-full flex flex-col justify-between origin-center will-change-transform"
        >
          {heroContent}
        </motion.div>

        {/* Subtle darkening veil as Page 2 slides up over Page 1 */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroDimOpacity }}
          className="pointer-events-none absolute inset-0 z-30 bg-[#0D0204]"
        />
      </section>
    </div>
  );
}
