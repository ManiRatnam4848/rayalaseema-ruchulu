import { dishPhotoUrl } from '../data/dishPhotos';
import { IMG_GUTTI_VANKAYA } from '../data/menuData';
import { DishImage } from './DishImage';
import { SectionRevealHeading } from './SectionRevealHeading';

export function AboutSection() {
  return (
    <section
      id="about"
      aria-label="Our Rayalaseema Heritage"
      className="relative z-10 scroll-mt-28 bg-[#FAF7F2] border-y border-[#4A0E14]/15 py-16 sm:py-24"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#4A0E14]/15 min-h-[300px]">
          <DishImage
            src={dishPhotoUrl('spec-gutti-vankaya') ?? IMG_GUTTI_VANKAYA}
            alt="Stone-ground Rayalaseema spice craft and Gutti Vankaya Kura"
            className="w-full h-full lg:h-full"
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center">
          <SectionRevealHeading
            eyebrow="Our Culinary Lineage"
            heading="Born in the Hearth of Rayalaseema, Served Across the Table"
            eyebrowClassName="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]"
            headingClassName="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#4A0E14] leading-tight [text-wrap:balance]"
          />
          <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#231F20]/85 max-w-2xl">
            Rayalaseema cuisine is celebrated across Andhra Pradesh and Telangana for its bold
            warmth, unhurried slow-simmered gravies, and deeply nourishing grains. From steaming
            millet ragi sangati paired with country chicken pulusu to hand-stuffed baby eggplants
            simmered in roasted peanut and sesame masala, every dish honors generations of Telugu
            home-kitchen craft.
          </p>

          <div className="mt-8 pt-8 border-t border-[#4A0E14]/12 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <p className="font-serif text-2xl font-semibold text-[#4A0E14]">Stone-Ground</p>
              <p className="mt-1 text-xs text-[#231F20]/75 leading-relaxed">
                Whole Guntur chilies, coriander seeds, and black pepper roasted fresh each morning.
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl font-semibold text-[#4A0E14]">Copper Handi Dum</p>
              <p className="mt-1 text-xs text-[#231F20]/75 leading-relaxed">
                Aged basmati and chitti muthyalu rice sealed gently over fragrant saffron and ghee.
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl font-semibold text-[#4A0E14]">Warm Hospitality</p>
              <p className="mt-1 text-xs text-[#231F20]/75 leading-relaxed">
                Family packs, weekend feasts, and bespoke regional catering across the USA.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
