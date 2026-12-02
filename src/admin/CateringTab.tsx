import { Mail, Phone } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CATERING_STATUSES, loadCatering, updateCatering, type CateringRequest, type CateringStatus } from './adminApi';
import { Button, Card, ErrorBox, inputClass, useToast } from './ui';

const STATUS_STYLE: Record<CateringStatus, string> = {
  new: 'bg-[#C59B3E]/20 text-[#8A6A24]',
  contacted: 'bg-blue-50 text-blue-800',
  booked: 'bg-green-50 text-green-800',
  declined: 'bg-[#231F20]/8 text-[#231F20]/60',
};
const STATUS_LABEL: Record<CateringStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  booked: 'Booked',
  declined: 'Declined',
};

function contactLink(contact: string): { href: string; isEmail: boolean } {
  if (contact.includes('@')) return { href: `mailto:${contact}`, isEmail: true };
  const digits = contact.replace(/\D/g, '');
  return { href: `tel:+${digits.length === 10 ? `1${digits}` : digits}`, isEmail: false };
}

function RequestCard({ request, onChanged }: { request: CateringRequest; onChanged: (r: CateringRequest) => void }) {
  const toast = useToast();
  const [note, setNote] = useState(request.admin_note);
  const [busy, setBusy] = useState(false);
  const link = contactLink(request.contact);
  const eventDate = new Date(`${request.event_date}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const save = async (patch: { status?: CateringStatus; admin_note?: string }, message: string) => {
    setBusy(true);
    try {
      await updateCatering(request.id, patch);
      onChanged({ ...request, ...patch });
      toast(message);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-[#4A0E14]">
            {request.name} · {request.guest_count} guests · {eventDate}
          </p>
          <p className="text-xs text-[#231F20]/60">
            {request.preference} · received {new Date(request.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
            {!request.email_sent && ' · email notification not sent'}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[request.status]}`}>{STATUS_LABEL[request.status]}</span>
      </div>

      <a href={link.href} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A0E14] underline">
        {link.isEmail ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />} {request.contact}
      </a>
      {request.notes && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-[#F5F1E8] p-2.5 text-sm">{request.notes}</p>}

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start">
        <select
          className={`${inputClass} sm:max-w-[170px]`}
          value={request.status}
          disabled={busy}
          aria-label={`Status for ${request.name}`}
          onChange={(e) => {
            const status = e.target.value as CateringStatus;
            void save({ status }, `Marked as ${STATUS_LABEL[status].toLowerCase()}`);
          }}
        >
          {CATERING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <textarea
          className={inputClass}
          rows={1}
          placeholder="Private note (only admins see this)"
          value={note}
          maxLength={2000}
          onChange={(e) => setNote(e.target.value)}
          aria-label={`Private note for ${request.name}`}
        />
        {note !== request.admin_note && (
          <Button onClick={() => save({ admin_note: note }, 'Note saved')} disabled={busy} className="shrink-0">
            Save note
          </Button>
        )}
      </div>
    </Card>
  );
}

export function CateringTab() {
  const [requests, setRequests] = useState<CateringRequest[]>([]);
  const [filter, setFilter] = useState<CateringStatus | 'all' | 'open'>('open');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setRequests(await loadCatering());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const shown = useMemo(
    () =>
      requests.filter((r) =>
        filter === 'all' ? true : filter === 'open' ? r.status === 'new' || r.status === 'contacted' : r.status === filter
      ),
    [requests, filter]
  );
  const newCount = requests.filter((r) => r.status === 'new').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">Catering requests</h1>
          <p className="text-sm text-[#231F20]/65">
            {newCount > 0 ? `${newCount} new request${newCount === 1 ? '' : 's'} waiting.` : 'No new requests.'} Newest first.
          </p>
        </div>
        <div className="flex gap-2">
          <select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Show">
            <option value="open">To do (new + contacted)</option>
            <option value="all">All requests</option>
            {CATERING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]} only
              </option>
            ))}
          </select>
          <Button variant="secondary" onClick={() => void reload()}>
            Refresh
          </Button>
        </div>
      </div>
      <ErrorBox message={error} />
      {loading && <p className="text-sm text-[#231F20]/60">Loading requests…</p>}
      {!loading && shown.length === 0 && !error && <p className="text-sm text-[#231F20]/60">Nothing here.</p>}
      <div className="space-y-3">
        {shown.map((r) => (
          <RequestCard key={r.id} request={r} onChanged={(next) => setRequests((prev) => prev.map((x) => (x.id === next.id ? next : x)))} />
        ))}
      </div>
    </div>
  );
}
