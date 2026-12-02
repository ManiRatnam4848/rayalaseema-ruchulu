import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { LayoutGroup } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Footer } from './components/Footer';
import { IntroCurtain } from './components/IntroCurtain';
import { Navbar } from './components/Navbar';
import { OrderDrawer } from './components/OrderDrawer';
import { LenisContext } from './context/LenisContext';
import { useSiteData } from './context/SiteDataContext';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import type { CartItem, CategoryId, DishVariant, MenuItem, WheelSpecialCard } from './types/menu';
import {
  addItemToCart,
  calculateCartSummary,
  removeCartItem,
  updateCartQuantity,
} from './utils/menuLogic';

const INTRO_STORAGE_KEY = 'rr-intro-seen';

function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.pathname !== '/') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

function markIntroSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota or private-browsing exceptions
  }
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { menuItems, info } = useSiteData();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [introState, setIntroState] = useState<'playing' | 'done'>(() =>
    shouldPlayIntro() ? 'playing' : 'done'
  );
  const [curtainPhase, setCurtainPhase] = useState<'reveal' | 'splitting'>('reveal');
  const [heroEntranceReady, setHeroEntranceReady] = useState<boolean>(
    () => introState === 'done'
  );
  const [heroEntranceDelay, setHeroEntranceDelay] = useState<number>(() =>
    introState === 'done' ? 0.1 : 0
  );

  const lenisRef = useRef<Lenis | null>(null);
  const cartSummary = calculateCartSummary(cart);
  const isMenuPage = location.pathname === '/menu';

  // Opening temple-curtain intro sequence (only on Home): 0.0s reveal -> 0.6s split -> 0.8s hero entrance -> 1.6s remove
  useEffect(() => {
    if (introState !== 'playing') return;

    const splitTimer = window.setTimeout(() => {
      setCurtainPhase('splitting');
    }, 600);

    const entranceTimer = window.setTimeout(() => {
      setHeroEntranceDelay(0);
      setHeroEntranceReady(true);
    }, 800);

    const finishTimer = window.setTimeout(() => {
      markIntroSeen();
      setIntroState('done');
    }, 1600);

    return () => {
      window.clearTimeout(splitTimer);
      window.clearTimeout(entranceTimer);
      window.clearTimeout(finishTimer);
    };
  }, [introState]);

  const handleSkipIntro = useCallback(() => {
    markIntroSeen();
    setCurtainPhase('splitting');
    setIntroState('done');
    setHeroEntranceDelay(0.1);
    setHeroEntranceReady(true);
  }, []);

  // Initialize Lenis smooth scrolling once (disabled when prefers-reduced-motion: reduce)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, []);

  // Pause Lenis background scrolling while Order Drawer is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isCartOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isCartOpen, lenisInstance]);

  const scrollTo = useCallback(
    (target: string | HTMLElement, customOffset?: number) => {
      const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
      if (!el) return;
      const offset = customOffset ?? (location.pathname === '/menu' ? -210 : -100);
      if (lenisRef.current) {
        lenisRef.current.resize();
        lenisRef.current.scrollTo(el, { offset });
      } else {
        const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
        window.scrollTo({ top, behavior: 'auto' });
      }
    },
    [location.pathname]
  );

  // Scroll to top or #hash on route changes using Lenis
  useEffect(() => {
    const hash = location.hash;
    if (hash) {
      const timer = window.setTimeout(() => {
        const el = document.querySelector<HTMLElement>(hash);
        if (el) {
          const offset = location.pathname === '/menu' ? -210 : -100;
          if (lenisRef.current) {
            lenisRef.current.resize();
            lenisRef.current.scrollTo(el, { offset });
          } else {
            const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
            window.scrollTo({ top, behavior: 'auto' });
          }
        }
      }, 120);
      return () => window.clearTimeout(timer);
    }

    if (lenisRef.current) {
      lenisRef.current.resize();
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  const handleSelectCategory = useCallback(
    (categoryId: CategoryId) => {
      navigate(`/menu#${categoryId}`);
    },
    [navigate]
  );

  const handleAddToCart = useCallback((item: MenuItem, variant?: DishVariant) => {
    if (item.isAvailable === false) return; // sold out today
    setCart((prev) => addItemToCart(prev, item, variant));
    setIsCartOpen(true);
  }, []);

  const handleAddWheelSpecial = useCallback((card: WheelSpecialCard) => {
    const matched = menuItems.find((m) => m.id === card.menuItemId);
    if (matched?.isAvailable === false) return; // sold out today
    const itemToAdd: MenuItem = matched ?? {
      id: card.menuItemId,
      name: card.name,
      category: 'rayalaseema-specials',
      categoryLabel: 'Rayalaseema Specials',
      subcategory: 'Heritage Plates',
      description: card.description,
      price: card.price,
      image: card.image,
      spiceLevel: card.spiceLevel,
    };
    setCart((prev) => addItemToCart(prev, itemToAdd));
    setIsCartOpen(true);
  }, [menuItems]);

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCart((prev) => updateCartQuantity(prev, cartKey, delta));
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => removeCartItem(prev, cartKey));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // "Order Online" opens the restaurant's real Square ordering page in a new tab.
  const handleOrderOnline = useCallback(() => {
    window.open(info.orderOnlineUrl, '_blank', 'noopener,noreferrer');
  }, [info.orderOnlineUrl]);

  const handleOpenSearch = useCallback(() => {
    navigate('/menu', { state: { focusSearch: Date.now() } });
  }, [navigate]);

  const lenisContextValue = useMemo(
    () => ({ lenis: lenisInstance, scrollTo }),
    [lenisInstance, scrollTo]
  );

  const showCenterPlaqueInNavbar =
    isMenuPage || introState === 'done' || curtainPhase === 'splitting';

  return (
    <LenisContext.Provider value={lenisContextValue}>
      <LayoutGroup>
        <div className="min-h-screen parchment-texture text-[#231F20] flex flex-col">
          {!isMenuPage && introState === 'playing' && (
            <IntroCurtain phase={curtainPhase} onSkip={handleSkipIntro} />
          )}

          <Navbar
            itemCount={cartSummary.itemCount}
            onOpenSearch={handleOpenSearch}
            onOpenCart={() => setIsCartOpen(true)}
            onOrderOnline={handleOrderOnline}
            showPlaque={showCenterPlaqueInNavbar}
            elevatePlaqueDuringIntro={!isMenuPage && introState === 'playing'}
            entranceReady={isMenuPage ? true : heroEntranceReady}
            entranceDelay={isMenuPage ? 0 : heroEntranceDelay}
            forceSolid={isMenuPage}
          />

          <main className="flex-1 flex flex-col">
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    entranceReady={heroEntranceReady}
                    entranceDelay={heroEntranceDelay}
                    onOrderOnline={handleOrderOnline}
                    onAddToCart={handleAddToCart}
                    onAddWheelSpecial={handleAddWheelSpecial}
                  />
                }
              />
              <Route path="/menu" element={<MenuPage onAddToCart={handleAddToCart} />} />
              <Route
                path="*"
                element={
                  <HomePage
                    entranceReady={heroEntranceReady}
                    entranceDelay={heroEntranceDelay}
                    onOrderOnline={handleOrderOnline}
                    onAddToCart={handleAddToCart}
                    onAddWheelSpecial={handleAddWheelSpecial}
                  />
                }
              />
            </Routes>
          </main>

          <Footer onSelectCategory={handleSelectCategory} />

          <OrderDrawer
            isOpen={isCartOpen}
            summary={cartSummary}
            onClose={() => setIsCartOpen(false)}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
          />
        </div>
      </LayoutGroup>
    </LenisContext.Provider>
  );
}
