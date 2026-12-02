import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLenisScroll } from '../context/LenisContext';
import { useSiteData } from '../context/SiteDataContext';
import { RoyalCrestPlaqueFace } from './RoyalCrestPlaqueFace';

interface NavbarProps {
  itemCount: number;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOrderOnline: () => void;
  showPlaque?: boolean;
  elevatePlaqueDuringIntro?: boolean;
  entranceReady?: boolean;
  entranceDelay?: number;
  forceSolid?: boolean;
}

type TopNavSection = 'hero' | 'menu' | 'catering' | 'about' | 'contact';

export function Navbar({
  itemCount,
  onOpenSearch,
  onOpenCart,
  onOrderOnline,
  showPlaque = true,
  elevatePlaqueDuringIntro = false,
  entranceReady = true,
  entranceDelay = 0,
  forceSolid = false,
}: NavbarProps) {
  const { categories: CATEGORIES } = useSiteData();
  const location = useLocation();
  const navigate = useNavigate();
  const { lenis, scrollTo } = useLenisScroll();
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownMode, setDropdownMode] = useState<'hover' | 'click' | null>(null);
  const menusDropdownOpen = dropdownMode !== null;
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<TopNavSection>(() =>
    location.pathname === '/menu' ? 'menu' : 'hero'
  );
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const isSolid = forceSolid || isScrolled;

  // Track responsive plaque scale factor
  useEffect(() => {
    const handleResize = () => {
      setIsMobileViewport(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close menus dropdown when route changes or clicking outside
  useEffect(() => {
    setDropdownMode(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menusDropdownOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownMode(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownMode(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menusDropdownOpen]);

  // Sync transparent -> solid bar switch on Home (~70% hero scroll); always solid on /menu
  useEffect(() => {
    if (forceSolid || location.pathname === '/menu') {
      setIsScrolled(true);
      setActiveNav('menu');
      return;
    }

    const evaluateScroll = (scrollY: number) => {
      const heroSection =
        document.querySelector<HTMLElement>('#hero section') ?? document.getElementById('hero');
      const heroHeight = heroSection?.offsetHeight || window.innerHeight || 900;
      const threshold = heroHeight * 0.7;
      setIsScrolled(scrollY >= threshold);

      const probeY = 200;
      const cateringEl = document.getElementById('catering');
      const contactEl = document.getElementById('contact');
      const heritageEl = document.getElementById('heritage');

      if (cateringEl && cateringEl.getBoundingClientRect().top <= probeY + 120) {
        setActiveNav('catering');
      } else if (contactEl && contactEl.getBoundingClientRect().top <= probeY + 120) {
        setActiveNav('contact');
      } else if (heritageEl && heritageEl.getBoundingClientRect().top <= probeY + 120) {
        setActiveNav('about');
      } else {
        setActiveNav('hero');
      }
    };

    evaluateScroll(window.scrollY);

    if (lenis) {
      const onLenisScroll = ({ scroll }: { scroll: number }) => {
        evaluateScroll(scroll);
      };
      lenis.on('scroll', onLenisScroll);
      return () => {
        lenis.off('scroll', onLenisScroll);
      };
    }

    const onNativeScroll = () => evaluateScroll(window.scrollY);
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => window.removeEventListener('scroll', onNativeScroll);
  }, [forceSolid, lenis, location.pathname]);

  const handleHomeSectionLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    selector: string,
    navKey: TopNavSection
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setDropdownMode(null);

    if (selector === '#hero') {
      if (location.pathname !== '/') {
        navigate('/');
        return;
      }
      setActiveNav('hero');
      if (lenis) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    if (location.pathname !== '/') {
      navigate(`/${selector}`);
      return;
    }

    setActiveNav(navKey);
    scrollTo(selector);
  };

  const stateTransition = prefersReducedMotion || forceSolid
    ? { duration: 0 }
    : { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const };

  const makeDropIn = (slot: number) =>
    prefersReducedMotion || forceSolid
      ? {}
      : {
          initial: { y: -12, opacity: 0 },
          animate: entranceReady ? { y: 0, opacity: 1 } : { y: -12, opacity: 0 },
          transition: entranceReady
            ? {
                duration: 0.45,
                delay: entranceDelay + slot * 0.06,
                ease: [0.22, 1, 0.36, 1] as const,
              }
            : { duration: 0 },
        };

  const plaqueShrinkScale = isMobileViewport ? 0.64 : 0.467;
  const heroLinkShadowStyle = isSolid
    ? undefined
    : { textShadow: '0 1px 8px rgba(0, 0, 0, 0.45)' };

  const getNavLinkClass = (section: TopNavSection) => {
    const isActive = activeNav === section;
    const base =
      'group relative py-1 whitespace-nowrap shrink-0 transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C59B3E]';
    if (isSolid) {
      return `${base} ${
        isActive ? 'text-[#C59B3E]' : 'text-[#4A0E14] hover:text-[#C59B3E]'
      }`;
    }
    return `${base} ${
      isActive ? 'text-[#E3B65A]' : 'text-[#FAF7F2] hover:text-[#E3B65A]'
    }`;
  };

  const underlineClass = (isActive: boolean) =>
    `pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#E3B65A] origin-center transition-transform duration-200 ${
      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
    }`;

  return (
    <header
      data-testid="site-navbar"
      data-navbar-solid={isSolid ? 'true' : 'false'}
      className="fixed top-0 left-0 right-0 z-50 h-[72px]"
    >
      {/* Subtle 140px top readability gradient while over the landing hero */}
      {!forceSolid && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: isSolid ? 0 : 1 }}
          transition={stateTransition}
          className="pointer-events-none fixed top-0 left-0 right-0 h-[140px] bg-gradient-to-b from-[#1A0508]/70 to-transparent"
        />
      )}

      {/* Solid Ivory Bar Surface */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isSolid ? 1 : 0 }}
        transition={stateTransition}
        className="pointer-events-none absolute inset-0 bg-[#FAF7F2] border-b border-[#C59B3E]/40 shadow-[0_4px_20px_-8px_rgba(74,14,20,0.18)]"
      />

      {/* Three-Zone Navbar Row (fixed 72px height -> zero layout jumps) */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 h-[72px] flex lg:grid lg:grid-cols-[1fr_190px_1fr] items-center justify-between gap-3">
        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden">
          <motion.button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            style={heroLinkShadowStyle}
            {...makeDropIn(0)}
            className={`p-2 rounded-md transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-[#C59B3E] ${
              isSolid
                ? 'text-[#4A0E14] hover:text-[#C59B3E]'
                : 'text-[#FAF7F2] hover:text-[#E3B65A]'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </div>

        {/* Left Zone: HOME, MENUS (+ category dropdown), CATERING, ABOUT, CONTACT */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[10.5px] xl:text-[11px] font-semibold tracking-[0.15em] justify-self-start"
        >
          <motion.a
            href="/"
            onClick={(e) => handleHomeSectionLink(e, '#hero', 'hero')}
            style={heroLinkShadowStyle}
            {...makeDropIn(0)}
            className={getNavLinkClass('hero')}
          >
            <span>HOME</span>
            <span aria-hidden="true" className={underlineClass(activeNav === 'hero')} />
          </motion.a>

          <motion.span
            aria-hidden="true"
            {...makeDropIn(0.5)}
            className={`h-3.5 w-px shrink-0 transition-colors duration-300 ${
              isSolid ? 'bg-[#C59B3E]/55' : 'bg-[#FAF7F2]/35'
            }`}
          />

          <div className="flex items-center gap-4 xl:gap-6">
            {/* MENUS link + category dropdown */}
            <div
              ref={dropdownRef}
              className="relative flex items-center gap-0.5"
              onMouseEnter={() =>
                setDropdownMode((prev) => (prev === 'click' ? 'click' : 'hover'))
              }
              onMouseLeave={() =>
                setDropdownMode((prev) => (prev === 'hover' ? null : prev))
              }
            >
              <motion.div {...makeDropIn(1)} className="inline-flex items-center">
                <Link
                  to="/menu"
                  data-testid="nav-menus-link"
                  style={heroLinkShadowStyle}
                  onClick={() => setDropdownMode(null)}
                  className={getNavLinkClass('menu')}
                >
                  <span>MENUS</span>
                  <span aria-hidden="true" className={underlineClass(activeNav === 'menu')} />
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    setDropdownMode((prev) => (prev === 'click' ? null : 'click'))
                  }
                  aria-label="Toggle menu categories"
                  aria-expanded={menusDropdownOpen}
                  data-testid="nav-menus-dropdown-trigger"
                  style={heroLinkShadowStyle}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    isSolid
                      ? activeNav === 'menu'
                        ? 'text-[#C59B3E]'
                        : 'text-[#4A0E14] hover:text-[#C59B3E]'
                      : activeNav === 'menu'
                        ? 'text-[#E3B65A]'
                        : 'text-[#FAF7F2] hover:text-[#E3B65A]'
                  }`}
                >
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      menusDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </motion.div>

              <AnimatePresence>
                {menusDropdownOpen && (
                  <motion.div
                    data-testid="nav-menus-dropdown"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full pt-2.5 z-50 w-60"
                  >
                    <div className="rounded-xl bg-[#FAF7F2] border border-[#C59B3E]/45 shadow-[0_18px_38px_-14px_rgba(74,14,20,0.32)] py-2 overflow-hidden">
                      <Link
                        to="/menu"
                        onClick={() => setDropdownMode(null)}
                        className="block px-4 py-2 text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#C59B3E] hover:bg-[#F5F1E8] border-b border-[#C59B3E]/25"
                      >
                        Full Food Menu →
                      </Link>
                      {CATEGORIES.map((category) => (
                        <Link
                          key={category.id}
                          to={`/menu#${category.id}`}
                          data-testid={`nav-dropdown-${category.id}`}
                          onClick={() => setDropdownMode(null)}
                          className="block px-4 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase text-[#4A0E14] hover:bg-[#F5F1E8] hover:text-[#C59B3E] transition-colors"
                        >
                          {category.shortLabel}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.a
              href="/#catering"
              onClick={(e) => handleHomeSectionLink(e, '#catering', 'catering')}
              style={heroLinkShadowStyle}
              {...makeDropIn(2)}
              className={getNavLinkClass('catering')}
            >
              <span>CATERING</span>
              <span aria-hidden="true" className={underlineClass(activeNav === 'catering')} />
            </motion.a>

            <motion.a
              href="/#heritage"
              onClick={(e) => handleHomeSectionLink(e, '#heritage', 'about')}
              style={heroLinkShadowStyle}
              {...makeDropIn(3)}
              className={getNavLinkClass('about')}
            >
              <span>ABOUT</span>
              <span aria-hidden="true" className={underlineClass(activeNav === 'about')} />
            </motion.a>

            <motion.a
              href="/#contact"
              onClick={(e) => handleHomeSectionLink(e, '#contact', 'contact')}
              style={heroLinkShadowStyle}
              {...makeDropIn(4)}
              className={getNavLinkClass('contact')}
            >
              <span>CONTACT</span>
              <span aria-hidden="true" className={underlineClass(activeNav === 'contact')} />
            </motion.a>
          </div>
        </nav>

        {/* Center Reserved Column (plaque hangs cleanly from top-0 centered over viewport) */}
        <div className="hidden lg:block w-[190px] h-full pointer-events-none" aria-hidden="true" />

        {/* Center Zone: Hanging Temple-Arch "Royal Crest" Plaque */}
        <div
          className={`pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 ${
            elevatePlaqueDuringIntro ? 'z-[110]' : 'z-30'
          }`}
        >
          {showPlaque && (
            <motion.a
              href="/"
              onClick={(e) => handleHomeSectionLink(e, '#hero', 'hero')}
              aria-label="Rayalaseema Ruchulu Home"
              data-testid="royal-crest-plaque"
              initial={false}
              animate={{
                scale: isSolid ? plaqueShrinkScale : 1,
                y: isSolid ? 1 : 0,
              }}
              transition={stateTransition}
              style={{ transformOrigin: 'top center' }}
              className="pointer-events-auto relative flex items-center justify-center w-[130px] h-[104px] sm:w-[190px] sm:h-[150px] focus-visible:outline-2 focus-visible:outline-[#C59B3E] rounded-b-xl will-change-transform"
            >
              <motion.div
                layoutId={prefersReducedMotion || forceSolid ? undefined : 'royal-crest-plaque'}
                transition={
                  prefersReducedMotion || forceSolid
                    ? { duration: 0 }
                    : { duration: 0.85, ease: [0.76, 0, 0.24, 1] }
                }
                className="relative flex items-center justify-center w-full h-full will-change-transform"
              >
                <RoyalCrestPlaqueFace
                  frameOpacity={isSolid ? 0 : 1}
                  frameDuration={prefersReducedMotion || forceSolid ? 0 : 0.4}
                />
              </motion.div>
            </motion.a>
          )}
        </div>

        {/* Right Zone: Search icon, Bag icon with conditional live count, Order Online pill CTA */}
        <div className="flex items-center justify-end gap-2 sm:gap-4 shrink-0 justify-self-end">
          <motion.button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search menu dishes"
            data-testid="nav-search-btn"
            style={heroLinkShadowStyle}
            {...makeDropIn(5)}
            className={`p-2 rounded-full transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C59B3E] ${
              isSolid
                ? 'text-[#4A0E14] hover:text-[#C59B3E]'
                : 'text-[#FAF7F2] hover:text-[#E3B65A]'
            }`}
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open order bag (${itemCount} ${itemCount === 1 ? 'item' : 'items'})`}
            style={heroLinkShadowStyle}
            {...makeDropIn(6)}
            className={`relative p-2 rounded-full transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C59B3E] ${
              isSolid
                ? 'text-[#4A0E14] hover:text-[#C59B3E]'
                : 'text-[#FAF7F2] hover:text-[#E3B65A]'
            }`}
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
            <AnimatePresence>
              {itemCount > 0 && (
                <motion.span
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                  className="pointer-events-none absolute -top-0.5 -right-0.5"
                >
                  <motion.span
                    key={itemCount}
                    data-testid="cart-badge-count"
                    initial={prefersReducedMotion ? false : { scale: 0.6 }}
                    animate={{ scale: prefersReducedMotion ? 1 : [0.6, 1.15, 1] }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ textShadow: 'none' }}
                    className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center tabular-nums transition-colors duration-300 ${
                      isSolid
                        ? 'bg-[#4A0E14] text-[#FAF7F2]'
                        : 'bg-[#E3B65A] text-[#231F20]'
                    }`}
                  >
                    {itemCount}
                  </motion.span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOrderOnline}
            {...makeDropIn(7)}
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#E3B65A] to-[#C59B3E] hover:from-[#ECC36E] hover:to-[#CFA446] text-[#231F20] px-5 py-2 text-[11px] font-bold tracking-[0.14em] uppercase transition-all duration-300 hover:shadow-[0_0_20px_rgba(227,182,90,0.55)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FAF7F2]"
          >
            Order Online
          </motion.button>
        </div>
      </div>

      {/* Mobile collapsible navigation drawer (always solid ivory) */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="relative z-40 lg:hidden border-t border-[#C59B3E]/30 bg-[#FAF7F2] px-6 py-4 flex flex-col gap-3 shadow-lg"
        >
          <a
            href="/"
            onClick={(e) => handleHomeSectionLink(e, '#hero', 'hero')}
            className="text-xs font-semibold tracking-[0.16em] text-[#4A0E14] hover:text-[#C59B3E] py-1"
          >
            HOME
          </a>
          <Link
            to="/menu"
            onClick={() => setMobileMenuOpen(false)}
            className="text-xs font-semibold tracking-[0.16em] text-[#4A0E14] hover:text-[#C59B3E] py-1"
          >
            MENUS
          </Link>
          <a
            href="/#catering"
            onClick={(e) => handleHomeSectionLink(e, '#catering', 'catering')}
            className="text-xs font-semibold tracking-[0.16em] text-[#4A0E14] hover:text-[#C59B3E] py-1"
          >
            CATERING
          </a>
          <a
            href="/#heritage"
            onClick={(e) => handleHomeSectionLink(e, '#heritage', 'about')}
            className="text-xs font-semibold tracking-[0.16em] text-[#4A0E14] hover:text-[#C59B3E] py-1"
          >
            ABOUT
          </a>
          <a
            href="/#contact"
            onClick={(e) => handleHomeSectionLink(e, '#contact', 'contact')}
            className="text-xs font-semibold tracking-[0.16em] text-[#4A0E14] hover:text-[#C59B3E] py-1"
          >
            CONTACT
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOrderOnline();
            }}
            className="mt-1 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#E3B65A] to-[#C59B3E] text-[#231F20] px-5 py-2.5 text-[11px] font-bold tracking-[0.14em] uppercase"
          >
            Order Online
          </button>
        </nav>
      )}
    </header>
  );
}
