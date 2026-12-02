import { useSiteData } from '../context/SiteDataContext';
import { buildHoursTable } from '../data/siteData';
import { Facebook, Instagram } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLenisScroll } from '../context/LenisContext';
import { LOGO_IMAGE_PATH } from '../data/menuData';
import type { CategoryId } from '../types/menu';

interface FooterProps {
  onSelectCategory?: (id: CategoryId) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  const { info, weeklyHours, categories: CATEGORIES } = useSiteData();
  const hoursTable = buildHoursTable(weeklyHours);
  const { scrollTo } = useLenisScroll();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <footer
      aria-label="Site footer"
      className="relative z-10 bg-[#4A0E14] text-[#FAF7F2] border-t-2 border-[#C59B3E]/55 scroll-mt-24"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-14 sm:py-16">
        {/* Centered Brand Emblem on Ivory Badge so maroon pillars stay crisp */}
        <div className="flex flex-col items-center text-center pb-12 border-b border-[#C59B3E]/25">
          <div className="inline-flex items-center justify-center rounded-xl bg-[#FAF7F2] border border-[#C59B3E]/70 px-6 py-4 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)]">
            <img
              src={LOGO_IMAGE_PATH}
              alt="Rayalaseema Ruchulu — Authentic Telugu Cuisine"
              referrerPolicy="no-referrer"
              className="h-20 sm:h-24 w-auto object-contain select-none"
            />
          </div>
          <p className="mt-5 font-serif text-lg sm:text-xl italic text-[#FAF7F2]/90">
            &ldquo;Experience the rich heritage of Telugu culinary traditions.&rdquo;
          </p>
        </div>

        {/* Three Balanced Footer Columns */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-3 gap-10 border-b border-[#C59B3E]/25">
          {/* Location & Hours */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
              Kitchen &amp; Dining Room
            </p>
            <h3 className="mt-2 font-serif text-xl font-semibold text-[#FAF7F2]">
              Location &amp; Hours
            </h3>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#FAF7F2]/80">
              {info.address}
              <br />
              Phone:{' '}
              <a
                href={info.phoneHref}
                className="text-[#FAF7F2] hover:text-[#C59B3E] transition-colors"
              >
                {info.phone}
              </a>
            </p>
            <div className="mt-4 space-y-1 text-xs text-[#FAF7F2]/80">
              {hoursTable.map((row) => (
                <p key={row.days}>
                  <span className="text-[#C59B3E] font-medium">{row.days}:</span> {row.hours}
                </p>
              ))}
              <p>
                <span className="text-[#C59B3E] font-medium">Email:</span>{' '}
                <a
                  href={info.emailHref}
                  className="hover:text-[#C59B3E] transition-colors"
                >
                  {info.email}
                </a>
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href={info.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rayalaseema Ruchulu on Facebook"
                className="w-9 h-9 rounded-full border border-[#C59B3E]/50 text-[#C59B3E] flex items-center justify-center hover:bg-[#C59B3E] hover:text-[#4A0E14] transition-colors"
              >
                <Facebook className="w-4 h-4" strokeWidth={1.6} />
              </a>
              <a
                href={info.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rayalaseema Ruchulu on Instagram"
                className="w-9 h-9 rounded-full border border-[#C59B3E]/50 text-[#C59B3E] flex items-center justify-center hover:bg-[#C59B3E] hover:text-[#4A0E14] transition-colors"
              >
                <Instagram className="w-4 h-4" strokeWidth={1.6} />
              </a>
            </div>
          </div>

          {/* Quick Category Jump Links */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
              Explore Our Courses
            </p>
            <h3 className="mt-2 font-serif text-xl font-semibold text-[#FAF7F2]">
              Menu Chapters
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/menu#${category.id}`}
                    onClick={() => onSelectCategory?.(category.id)}
                    className="text-[#FAF7F2]/80 hover:text-[#C59B3E] transition-colors tracking-[0.08em] uppercase text-left inline-block"
                  >
                    {category.shortLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* We Do Catering Contact */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
              Private Events &amp; Party Trays
            </p>
            <h3 className="mt-2 font-serif text-xl font-semibold text-[#FAF7F2]">
              We Do Catering
            </h3>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#FAF7F2]/80">
              Biryani Buckets, Family Packs, and custom Telugu banquet trays for weddings, house
              warmings, and corporate gatherings.
            </p>
            <div className="mt-4 space-y-1 text-xs text-[#FAF7F2]/85">
              <p>
                Catering line:{' '}
                <a href={info.phoneHref} className="hover:text-[#C59B3E] transition-colors">
                  {info.phone}
                </a>
              </p>
              <p>
                Email:{' '}
                <a href={info.emailHref} className="hover:text-[#C59B3E] transition-colors">
                  {info.email}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href="/#catering"
                  onClick={(e) => {
                    e.preventDefault();
                    if (location.pathname !== '/') {
                      navigate('/#catering');
                    } else {
                      scrollTo('#catering');
                    }
                  }}
                  className="inline-block text-[#C59B3E] hover:underline tracking-[0.14em] uppercase font-semibold"
                >
                  Request Catering Quote →
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#FAF7F2]/65 tracking-[0.08em]">
          <p>© {new Date().getFullYear()} Rayalaseema Ruchulu. All rights reserved.</p>
          <p>Authentic South Indian Telugu Cuisine</p>
        </div>
      </div>
    </footer>
  );
}
