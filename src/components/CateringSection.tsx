import { useSiteData } from '../context/SiteDataContext';
import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { CateringInquiryForm, CateringValidationResult } from '../types/menu';
import { validateCateringInquiry } from '../utils/menuLogic';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { SectionRevealHeading } from './SectionRevealHeading';

const INITIAL_FORM: CateringInquiryForm = {
  name: '',
  contact: '',
  eventDate: '',
  guestCount: '',
  preference: 'Mixed (Veg & Non-Veg)',
  notes: '',
};

export function CateringSection() {
  const { info } = useSiteData();
  const [form, setForm] = useState<CateringInquiryForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<CateringValidationResult['errors']>({});
  const [submittedInquiry, setSubmittedInquiry] = useState<CateringInquiryForm | null>(null);
  // 'saved' = stored in our database and emailed to the restaurant; 'email' = visitor's email app opened
  const [submitMode, setSubmitMode] = useState<'saved' | 'email'>('saved');
  const [isSending, setIsSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [honeypot, setHoneypot] = useState('');

  /** Fallback when the database is not available: open the visitor's email app. */
  const openEmailDraft = () => {
    const subject = `Catering inquiry: ${form.guestCount} guests on ${form.eventDate}`;
    const body = [
      `Name: ${form.name}`,
      `Phone / email: ${form.contact}`,
      `Event date: ${form.eventDate}`,
      `Guests: ${form.guestCount}`,
      `Menu preference: ${form.preference}`,
      `Notes: ${form.notes || '-'}`,
    ].join('\n');
    window.location.href = `${info.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitMode('email');
    setSubmittedInquiry(form);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    const result = validateCateringInquiry(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setFormError('');

    if (!supabase) {
      openEmailDraft();
      return;
    }

    setIsSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('submit-catering', {
        body: { ...form, website: honeypot },
      });
      if (!error && data?.ok) {
        setSubmitMode('saved');
        setSubmittedInquiry(form);
        return;
      }
      // The server checked the form and found a problem: show it next to the fields.
      const response = (error as { context?: Response } | null)?.context;
      const payload: unknown = response ? await response.json().catch(() => null) : data;
      const serverErrors = (payload as { errors?: Record<string, string> } | null)?.errors;
      if (response && (response.status === 422 || response.status === 429) && serverErrors) {
        const { form: general, ...fieldErrors } = serverErrors;
        setErrors(fieldErrors as CateringValidationResult['errors']);
        setFormError(general ?? '');
        return;
      }
      openEmailDraft();
    } catch {
      openEmailDraft();
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="catering"
      aria-label="We Do Catering"
      className="relative z-10 scroll-mt-28 max-w-[1400px] mx-auto px-4 sm:px-8 py-16 sm:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left Editorial Column: Party Trays & Biryani Buckets Highlights */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#4A0E14] text-[#FAF7F2] rounded-xl p-7 sm:p-10 border border-[#C59B3E]/35">
          <div>
            <SectionRevealHeading
              eyebrow="Weddings · Housewarmings · Corporate Gatherings"
              heading="We Do Catering"
              eyebrowClassName="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]"
              headingClassName="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#FAF7F2] leading-tight"
            />
            <p className="mt-4 text-sm leading-relaxed text-[#FAF7F2]/85">
              Bring the unmistakable warmth of Rayalaseema Ruchulu to your celebration. From
              steaming Biryani Buckets to full-service banquet spreads, every tray is prepared fresh
              for your guest list.
            </p>

            <div className="mt-8 space-y-5 border-t border-[#FAF7F2]/15 pt-7">
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#C59B3E]">
                  Biryani Buckets (Serves 10–12)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#FAF7F2]/80">
                  Hyderabadi Dum, Gongura Goat, Vijayawada Boneless, Chitti Muthyala Pulav, and
                  Paneer Tikka Biryanis packed hot with mirchi ka salan and raita.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-xl font-semibold text-[#C59B3E]">
                  Artisanal Party Trays
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#FAF7F2]/80">
                  Half and full catering trays of Alasanda Vadalu, Gutti Vankaya Kura, Natukodi
                  Vepudu, Apollo Fish, Gobi 65, and freshly steamed Ragi Sangati.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-xl font-semibold text-[#C59B3E]">
                  Custom Spice & Dietary Menus
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#FAF7F2]/80">
                  Dedicated vegetarian, non-vegetarian, and mild kid-friendly stations tailored to
                  your gathering.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#FAF7F2]/15 text-xs text-[#FAF7F2]/75">
            Catering &amp; private dining:{' '}
            <a href={info.phoneHref} className="text-[#FAF7F2] font-semibold hover:text-[#E3B65A]">
              {info.phone}
            </a>{' '}
            ·
            Minimum 24 hours advance notice for custom banquet orders.
          </div>
        </div>

        {/* Right Inquiry Form */}
        <div className="lg:col-span-7 bg-[#FAF7F2] rounded-xl p-7 sm:p-10 border border-[#4A0E14]/15 flex flex-col justify-center">
          {submittedInquiry ? (
            <div
              data-testid="catering-confirmation"
              className="py-8 text-center max-w-md mx-auto"
            >
              <CheckCircle2 className="w-12 h-12 text-[#4A0E14] mx-auto" strokeWidth={1.5} />
              {submitMode === 'saved' ? (
                <>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-[#4A0E14]">
                    Request received
                  </h3>
                  <p className="mt-2 text-sm text-[#231F20]/80 leading-relaxed">
                    Thank you, <span className="font-semibold">{submittedInquiry.name}</span>. We have
                    your catering request for{' '}
                    <span className="font-semibold">{submittedInquiry.guestCount} guests</span> on{' '}
                    <span className="font-semibold">{submittedInquiry.eventDate}</span> and will
                    contact you at <span className="font-semibold">{submittedInquiry.contact}</span>.
                  </p>
                  <p className="mt-3 text-sm text-[#231F20]/80 leading-relaxed">
                    Need it sooner? Call us at{' '}
                    <a href={info.phoneHref} className="font-semibold text-[#4A0E14] underline">
                      {info.phone}
                    </a>
                    .
                  </p>
                </>
              ) : (
              <>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-[#4A0E14]">
                Almost done: press Send
              </h3>
              <p className="mt-2 text-sm text-[#231F20]/80 leading-relaxed">
                Thank you, <span className="font-semibold">{submittedInquiry.name}</span>. Your
                email app has opened with your catering request for{' '}
                <span className="font-semibold">{submittedInquiry.guestCount} guests</span> on{' '}
                <span className="font-semibold">{submittedInquiry.eventDate}</span>, addressed to{' '}
                <span className="font-semibold">{info.email}</span>. Press{' '}
                <span className="font-semibold">Send</span> so it reaches us.
              </p>
              <p className="mt-3 text-sm text-[#231F20]/80 leading-relaxed">
                Email app didn't open? Call us at{' '}
                <a href={info.phoneHref} className="font-semibold text-[#4A0E14] underline">
                  {info.phone}
                </a>
                .
              </p>
              </>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmittedInquiry(null);
                  setForm(INITIAL_FORM);
                }}
                className="mt-6 rounded-full bg-[#4A0E14] hover:bg-[#3A0A0F] text-[#FAF7F2] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
              >
                Submit Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="relative space-y-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
                  Request a Custom Quote
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#4A0E14]">
                  Plan Your Event Menu
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="catering-name"
                    className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="catering-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Karthikeya Rao"
                    className="w-full rounded-lg border border-[#4A0E14]/25 bg-[#F5F1E8]/60 px-3.5 py-2.5 text-sm text-[#231F20] focus:border-[#4A0E14] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#991b1b]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="catering-contact"
                    className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14] mb-1.5"
                  >
                    Phone or Email
                  </label>
                  <input
                    id="catering-contact"
                    type="text"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    placeholder="(972) 555-0123 or email"
                    className="w-full rounded-lg border border-[#4A0E14]/25 bg-[#F5F1E8]/60 px-3.5 py-2.5 text-sm text-[#231F20] focus:border-[#4A0E14] focus:outline-none"
                  />
                  {errors.contact && (
                    <p className="mt-1 text-xs text-[#991b1b]">{errors.contact}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="catering-date"
                    className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14] mb-1.5"
                  >
                    Event Date
                  </label>
                  <input
                    id="catering-date"
                    type="date"
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full rounded-lg border border-[#4A0E14]/25 bg-[#F5F1E8]/60 px-3.5 py-2.5 text-sm text-[#231F20] focus:border-[#4A0E14] focus:outline-none"
                  />
                  {errors.eventDate && (
                    <p className="mt-1 text-xs text-[#991b1b]">{errors.eventDate}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="catering-guests"
                    className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14] mb-1.5"
                  >
                    Guest Count
                  </label>
                  <input
                    id="catering-guests"
                    type="number"
                    min={10}
                    value={form.guestCount}
                    onChange={(e) => setForm({ ...form, guestCount: e.target.value })}
                    placeholder="e.g. 50"
                    className="w-full rounded-lg border border-[#4A0E14]/25 bg-[#F5F1E8]/60 px-3.5 py-2.5 text-sm text-[#231F20] tabular-nums focus:border-[#4A0E14] focus:outline-none"
                  />
                  {errors.guestCount && (
                    <p className="mt-1 text-xs text-[#991b1b]">{errors.guestCount}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="catering-preference"
                    className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14] mb-1.5"
                  >
                    Menu Preference
                  </label>
                  <select
                    id="catering-preference"
                    value={form.preference}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        preference: e.target.value as CateringInquiryForm['preference'],
                      })
                    }
                    className="w-full rounded-lg border border-[#4A0E14]/25 bg-[#F5F1E8]/60 px-3 py-2.5 text-sm text-[#231F20] focus:border-[#4A0E14] focus:outline-none"
                  >
                    <option value="Mixed (Veg & Non-Veg)">Mixed (Veg & Non-Veg)</option>
                    <option value="Vegetarian Feast">Vegetarian Feast</option>
                    <option value="Non-Veg Royal Spread">Non-Veg Royal Spread</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="catering-notes"
                  className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A0E14] mb-1.5"
                >
                  Preferred Dishes or Notes (Optional)
                </label>
                <textarea
                  id="catering-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Tell us about spice preferences, biryani buckets, or live dosa station requests..."
                  className="w-full rounded-lg border border-[#4A0E14]/25 bg-[#F5F1E8]/60 px-3.5 py-2.5 text-sm text-[#231F20] focus:border-[#4A0E14] focus:outline-none"
                />
              </div>

              {/* Hidden from people; bots fill it in and get ignored */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="catering-website">Website</label>
                <input
                  id="catering-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm text-[#991b1b]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="rounded-full bg-[#4A0E14] hover:bg-[#3A0A0F] disabled:opacity-60 disabled:cursor-wait border border-[#C59B3E]/50 text-[#FAF7F2] px-7 py-3 text-xs font-semibold tracking-[0.16em] uppercase transition-colors"
              >
                {isSending
                  ? 'Sending…'
                  : isSupabaseConfigured
                    ? 'Send Catering Inquiry'
                    : 'Send Catering Inquiry by Email'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
