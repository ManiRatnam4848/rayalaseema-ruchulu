import { ChevronLeft, ChevronRight, Flame, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import type { WheelSpecialCard } from '../types/menu';
import { computeWheelCardTransform, formatUsd } from '../utils/menuLogic';
import { DishImage } from './DishImage';
import { SectionRevealHeading } from './SectionRevealHeading';

interface HeroWheelProps {
  onAddSpecial: (card: WheelSpecialCard) => void;
}

export function HeroWheel({ onAddSpecial }: HeroWheelProps) {
  const { wheelCards: WHEEL_CARDS, menuItems } = useSiteData();
  const soldOutIds = new Set(menuItems.filter((m) => m.isAvailable === false).map((m) => m.id));
  const totalCards = WHEEL_CARDS.length;

  const [dealProgress, setDealProgress] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    const params = new URLSearchParams(window.location.search);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return params.get('autostart') === '1' || reduced ? 1 : 0;
  });
  const [dealPercent, setDealPercent] = useState<number>(() => (dealProgress >= 1 ? 100 : 0));
  const [skipRequested, setSkipRequested] = useState(false);

  const rotationRef = useRef<number>(0);
  const velocityRef = useRef<number>(-0.075);
  const dealProgressRef = useRef<number>(dealProgress);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const lastDragXRef = useRef<number>(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hitBoxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flipRefs = useRef<(HTMLDivElement | null)[]>([]);

  dealProgressRef.current = dealProgress;

  // Handle entrance deal progress (0 -> 1 over ~1.45s) unless skipped/reduced-motion
  useEffect(() => {
    if (dealProgress >= 1 || skipRequested) {
      setDealProgress(1);
      setDealPercent(100);
      dealProgressRef.current = 1;
      return;
    }

    let frameId = 0;
    const startTime = performance.now();
    const duration = 1450;

    const stepDeal = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const t = Math.max(0, Math.min(1, elapsed / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      dealProgressRef.current = eased;
      setDealProgress(eased);
      setDealPercent(Math.round(eased * 100));

      if (t < 1) {
        frameId = requestAnimationFrame(stepDeal);
      }
    };

    frameId = requestAnimationFrame(stepDeal);
    return () => cancelAnimationFrame(frameId);
  }, [skipRequested]);

  // Continuous, uninterrupted wheel animation loop (no pause, lift, scale, or dimming on hover)
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(32, now - lastTime) / 16.67;
      lastTime = now;

      if (!reducedMotion && dealProgressRef.current >= 0.99) {
        if (!isDraggingRef.current) {
          const targetVel = -0.075;
          velocityRef.current += (targetVel - velocityRef.current) * Math.min(1, 0.08 * dt);
          rotationRef.current += velocityRef.current * dt;
        }
      }

      const stageWidth = stageRef.current?.clientWidth || 1200;
      const radiusPx = stageWidth < 640 ? 520 : 620;

      for (let i = 0; i < totalCards; i++) {
        const hitBoxEl = hitBoxRefs.current[i];
        const flipEl = flipRefs.current[i];
        if (!hitBoxEl) continue;

        const g = computeWheelCardTransform(
          i,
          totalCards,
          rotationRef.current,
          null,
          dealProgressRef.current,
          radiusPx
        );

        hitBoxEl.style.transform = `translate3d(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px, ${g.z.toFixed(1)}px) rotateZ(${g.rotateZ.toFixed(2)}deg)`;
        hitBoxEl.style.opacity = g.isVisible ? g.opacity.toFixed(3) : '0';
        hitBoxEl.style.zIndex = String(g.zIndex);
        hitBoxEl.style.pointerEvents = g.isVisible ? 'auto' : 'none';

        if (flipEl) {
          const stagger = Math.min(0.45, Math.abs(g.angleDeg) / 140);
          const localFlip = Math.max(
            0,
            Math.min(1, (dealProgressRef.current - stagger * 0.45) / (1 - stagger * 0.45))
          );
          const flipDeg = (1 - localFlip) * 180;
          flipEl.style.transform = `rotateY(${flipDeg.toFixed(2)}deg)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [totalCards]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    lastDragXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastDragXRef.current;
    lastDragXRef.current = e.clientX;
    const degDelta = dx * 0.14;
    rotationRef.current += degDelta;
    velocityRef.current = degDelta * 0.75;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      const delta = (e.deltaX || e.deltaY) * -0.05;
      rotationRef.current += delta;
      velocityRef.current = delta * 0.6;
    }
  };

  const nudgeWheel = (deg: number) => {
    velocityRef.current = deg * 0.22;
    rotationRef.current += deg;
  };

  return (
    <section
      id="rayalaseema-specials"
      data-category-section="rayalaseema-specials"
      aria-label="Rayalaseema Specials 3D Showcase Wheel"
      className="relative z-10 overflow-hidden bg-gradient-to-b from-[#FAF7F2] via-[#F5F1E8] to-[#F5F1E8] pt-10 sm:pt-12 pb-10 sm:pb-12 scroll-mt-28"
    >
      {/* Editorial Section Header & Controls */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 flex flex-wrap items-end justify-between gap-3 mb-4 sm:mb-5">
        <SectionRevealHeading
          eyebrow="THE SIGNATURE ROYAL COLLECTION"
          heading="Rayalaseema Specials"
          eyebrowClassName="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]"
          headingClassName="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#4A0E14] tracking-tight"
        />

        <div className="flex items-center gap-3">
          <span className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#4A0E14]/75 whitespace-nowrap">
            Our 15 signature regional dishes
          </span>

          {dealPercent < 100 ? (
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.14em] text-[#4A0E14] tabular-nums">
                {dealPercent}%
              </span>
              <button
                type="button"
                onClick={() => setSkipRequested(true)}
                className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#4A0E14] border border-[#4A0E14]/30 hover:border-[#4A0E14] px-2.5 py-1 rounded-full transition-colors cursor-pointer"
              >
                Skip
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => nudgeWheel(20)}
                aria-label="Rotate wheel left"
                className="p-1.5 rounded-full border border-[#4A0E14]/20 text-[#4A0E14] hover:border-[#C59B3E] hover:text-[#C59B3E] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => nudgeWheel(-20)}
                aria-label="Rotate wheel right"
                className="p-1.5 rounded-full border border-[#4A0E14]/20 text-[#4A0E14] hover:border-[#C59B3E] hover:text-[#C59B3E] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3D Wheel Stage */}
      <div
        ref={stageRef}
        data-testid="hero-wheel-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        style={{ perspective: '1600px' }}
        className="relative w-full h-[360px] sm:h-[410px] pt-5 sm:pt-6 [--wheel-card-w:150px] [--wheel-card-h:267px] sm:[--wheel-card-w:180px] sm:[--wheel-card-h:320px] overflow-hidden flex items-start justify-center select-none cursor-grab active:cursor-grabbing"
      >
        <div
          className="relative preserve-3d pointer-events-none"
          style={{ width: 'var(--wheel-card-w)', height: 'var(--wheel-card-h)' }}
        >
          {WHEEL_CARDS.map((card, index) => (
            <div
              key={card.id}
              data-testid={`wheel-hitbox-${index}`}
              ref={(el) => {
                hitBoxRefs.current[index] = el;
              }}
              className="absolute inset-0 preserve-3d will-change-transform"
              style={{ transformOrigin: 'center center' }}
            >
              <div
                ref={(el) => {
                  flipRefs.current[index] = el;
                }}
                className={`relative w-full h-full ${dealProgress < 1 ? 'preserve-3d' : ''}`}
              >
                {/* Front Face: Uniform 9:16 card with antique gold border */}
                <div className="absolute inset-0 backface-hidden rounded-xl overflow-hidden bg-[#2D080C] border border-[#C59B3E]/70 shadow-[0_14px_30px_-10px_rgba(35,31,32,0.3)] flex flex-col">
                  {/* Top 62%: Dish photo cleanly framed */}
                  <div className="relative w-full h-[62%] shrink-0 overflow-hidden bg-[#1D080A]">
                    <DishImage
                      src={card.image}
                      alt={card.name}
                      focusClass={card.imageFocus}
                      className="w-full h-full"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#2D080C] to-transparent" />

                    {/* Top price badge & quick-add button (adds without stopping wheel) */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between [backface-visibility:hidden] [transform:translateZ(0)] antialiased">
                      <span className="bg-[#FAF7F2] text-[#4A0E14] px-2 py-0.5 rounded text-[10px] font-bold tracking-[0.08em] tabular-nums shadow-xs">
                        {formatUsd(card.price)}
                      </span>
                      {soldOutIds.has(card.menuItemId) ? (
                        <span className="rounded bg-[#231F20]/80 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#FAF7F2]">
                          Sold out today
                        </span>
                      ) : (
                      <button
                        type="button"
                        onClick={() => onAddSpecial(card)}
                        aria-label={`Add ${card.name} (${formatUsd(card.price)}) to order`}
                        className="w-7 h-7 rounded-full bg-[#4A0E14] border border-[#C59B3E]/70 text-[#FAF7F2] hover:bg-[#C59B3E] hover:text-[#231F20] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C59B3E]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      )}
                    </div>
                  </div>

                  {/* Bottom 38%: Fixed-height resting nameplate */}
                  <div className="relative w-full h-[38%] shrink-0 overflow-hidden bg-[#2D080C] text-[#FAF7F2]">
                    <div className="relative z-10 h-full p-2.5 sm:p-3 flex flex-col justify-between antialiased">
                      <div>
                        <div className="flex items-center gap-1 text-[8.5px] sm:text-[9px] font-semibold tracking-[0.13em] uppercase text-[#C59B3E]">
                          <Flame className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{card.spiceLevel}</span>
                        </div>
                        <p className="mt-1 font-serif text-[13px] sm:text-[14px] leading-tight font-semibold text-[#FAF7F2] line-clamp-2">
                          {card.name}
                        </p>
                      </div>
                      <div className="pt-1.5 border-t border-[#C59B3E]/25 flex items-center justify-between text-[8.5px] sm:text-[9.5px] tracking-[0.12em] uppercase text-[#C59B3E]">
                        <span className="truncate pr-1.5">
                          {card.categoryLabel ?? 'Rayalaseema Special'}
                        </span>
                        <span className="font-bold text-[#FAF7F2] tabular-nums shrink-0">
                          {formatUsd(card.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Back Face (Deep Royal Maroon stamped with gold "RR" serif monogram) */}
                <div
                  className="absolute inset-0 backface-hidden rounded-xl bg-[#4A0E14] border-2 border-[#C59B3E]/80 flex flex-col items-center justify-center shadow-lg"
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <div className="w-[82%] h-[86%] border border-[#C59B3E]/40 rounded-lg flex flex-col items-center justify-center p-4">
                    <span className="font-serif text-3xl sm:text-4xl font-bold tracking-wider text-[#C59B3E]">
                      RR
                    </span>
                    <span className="mt-2 text-[8.5px] sm:text-[9px] tracking-[0.25em] uppercase text-[#FAF7F2]/80">
                      Rayalaseema
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Soft warm-ivory mist horizon fading lower edges smoothly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 sm:h-12 z-[45] bg-gradient-to-t from-[#F5F1E8] via-[#F5F1E8]/80 to-transparent"
        />
      </div>

      {/* Link to the full Menu page */}
      <div className="mt-4 flex justify-center px-4">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#4A0E14] hover:text-[#C59B3E] border-b border-[#C59B3E]/60 hover:border-[#C59B3E] pb-1 transition-colors"
        >
          See the full menu →
        </Link>
      </div>
    </section>
  );
}
