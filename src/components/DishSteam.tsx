import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

interface SteamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  maxAlpha: number;
  age: number;
  lifetime: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
}

const CANVAS_WIDTH = 360;
const CANVAS_HEIGHT = 440;
const SPAWN_BAND_WIDTH = 240;
const TARGET_PARTICLES = 84;

function createParticle(randomInitialAge: boolean): SteamParticle {
  const halfBand = SPAWN_BAND_WIDTH / 2;
  const centerX = CANVAS_WIDTH / 2;
  const lifetime = 4 + Math.random() * 3; // 4–7 seconds
  const age = randomInitialAge ? Math.random() * lifetime * 0.85 : 0;
  const vy = 0.45 + Math.random() * 0.45; // 0.45–0.9 px/frame at 60fps
  // Gaussian-like bias toward center of copper bowl while spanning full 240px band
  const radialBias = (Math.random() + Math.random() - 1) * halfBand;

  return {
    x: centerX + radialBias,
    y: CANVAS_HEIGHT - 8 - (randomInitialAge ? age * vy * 60 : 0),
    vx: (Math.random() - 0.5) * 0.14,
    vy,
    baseRadius: 22 + Math.random() * 26, // 22–48px
    maxAlpha: 0.16 + Math.random() * 0.12, // 0.16–0.28
    age,
    lifetime,
    swayAmp: 0.25 + Math.random() * 0.45,
    swayFreq: 1.4 + Math.random() * 1.6,
    phase: Math.random() * Math.PI * 2,
  };
}

export function DishSteam() {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const applySize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = CANVAS_WIDTH * dpr;
      canvas.height = CANVAS_HEIGHT * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    applySize();

    const particles: SteamParticle[] = Array.from({ length: TARGET_PARTICLES }, () =>
      createParticle(true)
    );

    let isVisibleInViewport = true;
    let isTabVisible = document.visibilityState !== 'hidden';
    let rafId = 0;
    let lastTime = performance.now();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]) {
                isVisibleInViewport = entries[0].isIntersecting;
                if (isVisibleInViewport && isTabVisible && rafId === 0) {
                  lastTime = performance.now();
                  rafId = requestAnimationFrame(renderFrame);
                }
              }
            },
            { threshold: 0.01 }
          )
        : null;

    observer?.observe(canvas);

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      if (isVisibleInViewport && isTabVisible && rafId === 0) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handleResize = () => {
      applySize();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', handleResize);

    const renderFrame = (now: number) => {
      if (!isVisibleInViewport || !isTabVisible) {
        rafId = 0;
        return;
      }

      const dtSeconds = Math.min(0.05, (now - lastTime) / 1000);
      const frameScale = dtSeconds * 60;
      lastTime = now;

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.age += dtSeconds;

        if (p.age >= p.lifetime || p.y < -60) {
          particles[i] = createParticle(false);
          continue;
        }

        const progress = p.age / p.lifetime;
        p.y -= p.vy * frameScale;
        p.x +=
          (p.vx + Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp) * frameScale;

        // Smooth fade in over first 12%, graceful fade out over remaining life
        const fadeIn = Math.min(1, progress / 0.12);
        const fadeOut = Math.max(0, 1 - (progress - 0.12) / 0.88);
        // Ensure particles fade out before reaching the top 20% of the canvas
        const topClearY = CANVAS_HEIGHT * 0.2;
        const topFadeRampY = CANVAS_HEIGHT * 0.42;
        const topFade =
          p.y <= topClearY
            ? 0
            : p.y >= topFadeRampY
              ? 1
              : (p.y - topClearY) / (topFadeRampY - topClearY);
        const alpha = p.maxAlpha * (progress < 0.12 ? fadeIn : fadeOut) * topFade;

        if (alpha <= 0.001) continue;

        const currentRadius = p.baseRadius * (1 + progress * 0.85);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, currentRadius);
        gradient.addColorStop(0, `rgba(255, 250, 244, ${alpha.toFixed(4)})`);
        gradient.addColorStop(0.5, `rgba(255, 248, 240, ${(alpha * 0.42).toFixed(4)})`);
        gradient.addColorStop(1, 'rgba(255, 248, 240, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Guarantee 100% transparency in the top 20% and soft bottom fade (even across large particle radii)
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      const verticalMask = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      verticalMask.addColorStop(0, 'rgba(0, 0, 0, 0)');
      verticalMask.addColorStop(0.2, 'rgba(0, 0, 0, 0)');
      verticalMask.addColorStop(0.42, 'rgba(0, 0, 0, 1)');
      verticalMask.addColorStop(0.9, 'rgba(0, 0, 0, 1)');
      verticalMask.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = verticalMask;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  const radialMask =
    'radial-gradient(ellipse 50% 50% at 50% 55%, black 40%, transparent 100%)';

  return (
    <canvas
      ref={canvasRef}
      data-testid="dish-steam-canvas"
      aria-hidden="true"
      className="pointer-events-none block w-[360px] h-[440px]"
      style={{
        width: `${CANVAS_WIDTH}px`,
        height: `${CANVAS_HEIGHT}px`,
        mixBlendMode: 'screen',
        maskImage: radialMask,
        WebkitMaskImage: radialMask,
      }}
    />
  );
}
