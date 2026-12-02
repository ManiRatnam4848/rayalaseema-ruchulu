/**
 * submit-catering: receives the website's catering form, checks it, saves it to
 * public.catering_inquiries and emails the restaurant (via Resend, if configured).
 *
 * Secrets (Supabase dashboard → Edge Functions → Secrets):
 *   RESEND_API_KEY        Resend API key (optional; without it requests are only saved)
 *   NOTIFY_EMAIL          where new requests are emailed (the restaurant's inbox)
 *   NOTIFY_FROM           sender, e.g. "Rayalaseema Ruchulu <catering@yourdomain.com>"
 *   ALLOWED_ORIGINS       comma-separated site URLs allowed to call this function
 * SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
 */
import { createClient } from 'npm:@supabase/supabase-js@2';
import { buildNotificationEmail, validateCateringRequest } from './validate.ts';

const RESTAURANT_TIME_ZONE = 'America/Chicago';
const MAX_REQUESTS_PER_CONTACT_PER_HOUR = 3;

function restaurantToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: RESTAURANT_TIME_ZONE }).format(new Date());
}

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const isLocal = origin !== null && /^http:\/\/localhost:\d+$/.test(origin);
  const allowOrigin = origin && (allowed.includes(origin) || isLocal) ? origin : (allowed[0] ?? '');
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  const cors = corsHeaders(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405, cors);

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json({ ok: false, errors: { form: 'Invalid request.' } }, 400, cors);
  }

  const result = validateCateringRequest(payload, restaurantToday());
  if (!result.ok) return json({ ok: false, errors: result.errors }, 422, cors);
  // Bots get a normal-looking success so they do not retry; nothing is saved.
  if (result.isBot) return json({ ok: true }, 200, cors);
  const request = result.value;

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  // Simple flood protection: at most a few requests per contact per hour.
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db
    .from('catering_inquiries')
    .select('id', { count: 'exact', head: true })
    .eq('contact', request.contact)
    .gte('created_at', since);
  if ((count ?? 0) >= MAX_REQUESTS_PER_CONTACT_PER_HOUR) {
    return json({ ok: false, errors: { form: 'We already have your request. We will be in touch soon.' } }, 429, cors);
  }

  const { data: saved, error: insertError } = await db
    .from('catering_inquiries')
    .insert({
      name: request.name,
      contact: request.contact,
      event_date: request.eventDate,
      guest_count: request.guestCount,
      preference: request.preference,
      notes: request.notes,
    })
    .select('id')
    .single();
  if (insertError || !saved) {
    console.error('catering insert failed', insertError);
    return json({ ok: false, errors: { form: 'Could not save your request. Please call us.' } }, 500, cors);
  }

  // Email the restaurant. A failed email never loses the request: it is already saved.
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const notifyTo = Deno.env.get('NOTIFY_EMAIL');
  let emailSent = false;
  if (resendKey && notifyTo) {
    const email = buildNotificationEmail(request);
    const isEmailContact = request.contact.includes('@');
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: Deno.env.get('NOTIFY_FROM') ?? 'Rayalaseema Ruchulu <onboarding@resend.dev>',
          to: notifyTo.split(',').map((e) => e.trim()),
          subject: email.subject,
          html: email.html,
          text: email.text,
          ...(isEmailContact ? { reply_to: request.contact } : {}),
        }),
      });
      emailSent = res.ok;
      if (!res.ok) console.error('resend failed', res.status, await res.text());
    } catch (error) {
      console.error('resend error', error);
    }
    if (emailSent) await db.from('catering_inquiries').update({ email_sent: true }).eq('id', saved.id);
  }

  return json({ ok: true, id: saved.id, emailSent }, 200, cors);
});
