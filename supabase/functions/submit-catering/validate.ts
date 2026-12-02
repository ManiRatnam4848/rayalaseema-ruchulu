/**
 * Server-side checks for a catering request. Pure TypeScript (no Deno or Node APIs)
 * so the same code runs in the Edge Function and in the unit tests.
 */

export const PREFERENCES = ['Mixed (Veg & Non-Veg)', 'Vegetarian Feast', 'Non-Veg Royal Spread'] as const;
export type Preference = (typeof PREFERENCES)[number];

export interface CateringRequest {
  name: string;
  contact: string;
  eventDate: string; // YYYY-MM-DD
  guestCount: number;
  preference: Preference;
  notes: string;
}

export type ValidationResult =
  | { ok: true; value: CateringRequest; isBot: false }
  | { ok: true; isBot: true }
  | { ok: false; errors: Record<string, string> };

const MIN_GUESTS = 10;
const MAX_GUESTS = 5000;
const MAX_DAYS_AHEAD = 730;

const asText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';

/** `today` is the restaurant-local date "YYYY-MM-DD" (passed in so it can be tested). */
export function validateCateringRequest(input: unknown, today: string): ValidationResult {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, errors: { form: 'Invalid request.' } };
  }
  const body = input as Record<string, unknown>;

  // Honeypot: a hidden field people never see. Bots fill it in.
  if (asText(body.website, 200) !== '') return { ok: true, isBot: true };

  const errors: Record<string, string> = {};

  const name = asText(body.name, 100);
  if (name.length < 2) errors.name = 'Please enter your full name.';

  const contact = asText(body.contact, 120);
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const isPhone = contact.replace(/\D/g, '').length >= 10;
  if (!isEmail && !isPhone) errors.contact = 'Enter a valid email address or 10-digit phone number.';

  const eventDate = asText(body.eventDate, 10);
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? new Date(`${eventDate}T12:00:00Z`) : null;
  if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== eventDate) {
    errors.eventDate = 'Please select an event date.';
  } else {
    const daysAhead = (parsed.getTime() - new Date(`${today}T12:00:00Z`).getTime()) / 86_400_000;
    if (daysAhead < 0) errors.eventDate = 'The event date is in the past.';
    else if (daysAhead > MAX_DAYS_AHEAD) errors.eventDate = 'Please choose a date within the next 2 years.';
  }

  const guestCount = Number(body.guestCount);
  if (!Number.isInteger(guestCount) || guestCount < MIN_GUESTS) {
    errors.guestCount = `Minimum catering order is for ${MIN_GUESTS} guests.`;
  } else if (guestCount > MAX_GUESTS) {
    errors.guestCount = 'For events this large, please call us directly.';
  }

  const preference = PREFERENCES.find((p) => p === body.preference);
  if (!preference) errors.preference = 'Please choose a menu preference.';

  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : '';

  if (Object.keys(errors).length > 0 || !preference) return { ok: false, errors };
  return { ok: true, isBot: false, value: { name, contact, eventDate, guestCount, preference, notes } };
}

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** The notification email the restaurant receives. */
export function buildNotificationEmail(req: CateringRequest): { subject: string; html: string; text: string } {
  const date = new Date(`${req.eventDate}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const rows: [string, string][] = [
    ['Name', req.name],
    ['Phone / email', req.contact],
    ['Event date', date],
    ['Guests', String(req.guestCount)],
    ['Menu', req.preference],
    ['Notes', req.notes || '-'],
  ];
  return {
    subject: `New catering request: ${req.guestCount} guests on ${date}`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: `<h2 style="font-family:Georgia,serif;color:#4A0E14">New catering request</h2>
<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
${rows
  .map(
    ([k, v]) =>
      `<tr><th align="left" style="padding:6px 16px 6px 0;color:#4A0E14">${escapeHtml(k)}</th><td style="padding:6px 0">${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`
  )
  .join('\n')}
</table>
<p style="font-family:Arial,sans-serif;font-size:13px;color:#666">You can also see and update this request in the website admin panel.</p>`,
  };
}
