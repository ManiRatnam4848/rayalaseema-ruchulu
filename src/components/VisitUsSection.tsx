import { useSiteData } from '../context/SiteDataContext';
import { buildHoursTable, upcomingClosures } from '../data/siteData';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { SectionRevealHeading } from './SectionRevealHeading';

interface VisitUsSectionProps {
  onOrderOnline: () => void;
}

export function VisitUsSection({ onOrderOnline }: VisitUsSectionProps) {
  const { info, weeklyHours, closures } = useSiteData();
  const nextClosures = upcomingClosures(closures);
  const hoursTable = buildHoursTable(weeklyHours);
  const embedMapSrc = `https://www.google.com/maps?q=${encodeURIComponent(info.mapEmbedQuery)}&output=embed`;

  return (
    <section
      id="contact"
      aria-label="Visit Us"
      className="relative z-10 bg-[#FAF7F2] border-b border-[#C59B3E]/25 py-16 sm:py-24 scroll-mt-24"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
        <SectionRevealHeading
          eyebrow="VISIT US"
          heading="Come Hungry, Leave Happy"
          eyebrowClassName="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]"
          headingClassName="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#4A0E14] leading-tight"
          className="mb-10 sm:mb-12"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-center">
          {/* Left Column: Embedded Google Map */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#C59B3E]/50 shadow-[0_14px_34px_-14px_rgba(74,14,20,0.16)] bg-[#F5F1E8] h-[380px]">
              <iframe
                src={embedMapSrc}
                loading="lazy"
                title="Rayalaseema Ruchulu location"
                className="w-full h-[380px] border-0"
              />
            </div>
          </div>

          {/* Right Column: Contact Details & Action Buttons */}
          <div className="lg:col-span-6 rounded-2xl border border-[#C59B3E]/50 bg-[#F5F1E8]/70 p-6 sm:p-7 lg:min-h-[380px] flex flex-col justify-between shadow-[0_14px_34px_-14px_rgba(74,14,20,0.12)]">
            <div className="space-y-3.5">
              {/* Address */}
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#4A0E14]/5 border border-[#C59B3E]/40 text-[#C59B3E] shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#8B681E]">
                    Address
                  </p>
                  <p className="mt-0.5 text-sm sm:text-base font-medium text-[#231F20]">
                    {info.address}
                  </p>
                  <a
                    href={info.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#4A0E14] hover:text-[#C59B3E] transition-colors"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#4A0E14]/5 border border-[#C59B3E]/40 text-[#C59B3E] shrink-0">
                  <Phone className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#8B681E]">
                    Phone
                  </p>
                  <a
                    href={info.phoneHref}
                    className="mt-0.5 inline-block text-sm sm:text-base font-medium text-[#231F20] hover:text-[#4A0E14] tabular-nums transition-colors"
                  >
                    {info.phone}
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#4A0E14]/5 border border-[#C59B3E]/40 text-[#C59B3E] shrink-0">
                  <Mail className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#8B681E]">
                    Email
                  </p>
                  <a
                    href={info.emailHref}
                    className="mt-0.5 inline-block text-sm sm:text-base font-medium text-[#231F20] hover:text-[#4A0E14] transition-colors"
                  >
                    {info.email}
                  </a>
                </div>
              </div>

              {/* Opening Hours Table */}
              <div className="flex items-start gap-3.5 pt-2 border-t border-[#C59B3E]/25">
                <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#4A0E14]/5 border border-[#C59B3E]/40 text-[#C59B3E] shrink-0">
                  <Clock className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#8B681E] mb-1">
                    Opening Hours
                  </p>
                  <table className="w-full max-w-sm text-xs sm:text-sm text-[#231F20]/85">
                    <tbody>
                      {hoursTable.map((row) => (
                        <tr key={row.days} className="border-b border-[#C59B3E]/15 last:border-b-0">
                          <th
                            scope="row"
                            className="py-1 pr-4 text-left font-semibold text-[#4A0E14]"
                          >
                            {row.days}
                          </th>
                          <td className="py-1 text-right tabular-nums">{row.hours}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {nextClosures.length > 0 && (
                    <ul className="mt-3 space-y-1 rounded-lg border border-[#4A0E14]/15 bg-[#4A0E14]/5 px-3 py-2 text-xs text-[#4A0E14]">
                      {nextClosures.map((c) => (
                        <li key={c.date}>
                          <span className="font-semibold">
                            Closed{' '}
                            {new Date(`${c.date}T12:00:00`).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                          {c.note ? `: ${c.note}` : ''}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons: Order Online (gold), Call Us (outline), Get Directions (outline) */}
            <div className="mt-5 pt-4 border-t border-[#C59B3E]/25 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOrderOnline}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#E3B65A] to-[#C59B3E] hover:from-[#ECC36E] hover:to-[#CFA446] text-[#231F20] px-6 py-2.5 text-[11px] font-bold tracking-[0.14em] uppercase transition-all cursor-pointer"
              >
                Order Online
              </button>

              <a
                href={info.phoneHref}
                className="inline-flex items-center justify-center rounded-full border border-[#4A0E14]/35 hover:border-[#4A0E14] text-[#4A0E14] hover:bg-[#4A0E14] hover:text-[#FAF7F2] px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors"
              >
                Call Us
              </a>

              <a
                href={info.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-[#4A0E14]/35 hover:border-[#4A0E14] text-[#4A0E14] hover:bg-[#4A0E14] hover:text-[#FAF7F2] px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors"
              >
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
