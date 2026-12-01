import type Lenis from 'lenis';
import { createContext, useContext } from 'react';

export interface LenisContextValue {
  lenis: Lenis | null;
  scrollTo: (target: string | HTMLElement) => void;
}

export const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  scrollTo: (target) => {
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 100);
    window.scrollTo({ top, behavior: 'auto' });
  },
});

export function useLenisScroll() {
  return useContext(LenisContext);
}
