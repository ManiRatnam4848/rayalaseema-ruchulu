import { Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  addClosure,
  loadHoursAndClosures,
  loadSettings,
  removeClosure,
  saveHours,
  saveSettings,
  type Closure,
  type HoursRow,
} from './adminApi';
import { Button, Card, ErrorBox, Field, TextInput, Toggle, useToast } from './ui';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

interface DayForm {
  open: boolean;
  opens: string;
  closes: string;
}

/** Checks the weekly hours. Returns a message per weekday with a problem. */
export function checkHours(days: DayForm[]): Record<number, string> {
  const errors: Record<number, string> = {};
  days.forEach((d, weekday) => {
    if (!d.open) return;
    if (!d.opens || !d.closes) errors[weekday] = 'Enter opening and closing times.';
    else if (d.opens >= d.closes) errors[weekday] = 'Closing time must be after opening time.';
  });
  return errors;
}

export function HoursTab() {
  const toast = useToast();
  const [days, setDays] = useState<DayForm[]>([]);
  const [summary, setSummary] = useState('');
  const [closures, setClosures] = useState<Closure[]>([]);
  const [newDate, setNewDate] = useState('');
  const [newNote, setNewNote] = useState('');
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [{ hours, closures: list }, settings] = await Promise.all([loadHoursAndClosures(), loadSettings()]);
      const byDay = new Map(hours.map((h) => [h.weekday, h]));
      setDays(
        DAYS.map((_, weekday) => {
          const h = byDay.get(weekday);
          return h && h.opens_at && h.closes_at
            ? { open: true, opens: h.opens_at.slice(0, 5), closes: h.closes_at.slice(0, 5) }
            : { open: false, opens: '11:00', closes: '22:00' };
        })
      );
      setSummary(settings.hours_summary);
      setClosures(list);
      setLoadError('');
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const setDay = (weekday: number, patch: Partial<DayForm>) =>
    setDays((prev) => prev.map((d, i) => (i === weekday ? { ...d, ...patch } : d)));

  const save = async () => {
    const found = checkHours(days);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      const rows: HoursRow[] = days.map((d, weekday) => ({
        weekday,
        opens_at: d.open ? d.opens : null,
        closes_at: d.open ? d.closes : null,
      }));
      await saveHours(rows);
      const settings = await loadSettings();
      if (settings.hours_summary !== summary.trim()) await saveSettings({ ...settings, hours_summary: summary.trim() });
      toast('Opening hours saved');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const add = async () => {
    if (!newDate) return;
    setBusy(true);
    try {
      await addClosure(newDate, newNote.trim());
      setNewDate('');
      setNewNote('');
      toast('Closure added');
      await reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c: Closure) => {
    setBusy(true);
    try {
      await removeClosure(c.id);
      toast('Closure removed');
      await reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not delete.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());

  return (
    <div className="space-y-6">
      <ErrorBox message={loadError} />
      <section className="space-y-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">Opening hours</h1>
          <p className="text-sm text-[#231F20]/65">Used on the website's hours table and the "Open today" line.</p>
        </div>
        <Card className="!p-2">
          {DISPLAY_ORDER.map((weekday) => {
            const d = days[weekday];
            if (!d) return null;
            return (
              <div key={weekday} className="border-b border-[#4A0E14]/8 p-2 last:border-b-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-24 font-semibold text-[#4A0E14]">{DAYS[weekday]}</span>
                  <label className="flex items-center gap-2 text-sm">
                    <Toggle checked={d.open} onChange={(v) => setDay(weekday, { open: v })} label={`Open on ${DAYS[weekday]}`} />
                    {d.open ? 'Open' : 'Closed'}
                  </label>
                  {d.open && (
                    <div className="flex items-center gap-2">
                      <TextInput type="time" aria-label={`${DAYS[weekday]} opens`} value={d.opens} onChange={(e) => setDay(weekday, { opens: e.target.value })} className="!w-auto" />
                      <span className="text-sm">to</span>
                      <TextInput type="time" aria-label={`${DAYS[weekday]} closes`} value={d.closes} onChange={(e) => setDay(weekday, { closes: e.target.value })} className="!w-auto" />
                    </div>
                  )}
                </div>
                {errors[weekday] && <p className="mt-1 text-xs text-[#991b1b]">{errors[weekday]}</p>}
              </div>
            );
          })}
        </Card>
        <Card>
          <Field label="Short hours line (shown at the bottom of the home page photo)" hint='e.g. "Tue–Fri from 11 AM · Sat–Sun from 8 AM · Mon closed"'>
            <TextInput value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={90} />
          </Field>
        </Card>
        <Button onClick={save} disabled={busy || days.length === 0}>
          {busy ? 'Saving…' : 'Save opening hours'}
        </Button>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#4A0E14]">Holiday closures</h2>
          <p className="text-sm text-[#231F20]/65">Days the restaurant is closed. The website shows "Closed today" and lists upcoming closures.</p>
        </div>
        <Card className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Field label="Date">
            <TextInput type="date" min={today} value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          </Field>
          <div className="flex-1">
            <Field label="Reason (optional)">
              <TextInput placeholder="Christmas Day" value={newNote} maxLength={160} onChange={(e) => setNewNote(e.target.value)} />
            </Field>
          </div>
          <Button onClick={add} disabled={!newDate || busy} className="shrink-0">
            <Plus className="h-4 w-4" /> Add closure
          </Button>
        </Card>
        <Card className="!p-2">
          {closures.length === 0 && <p className="p-2 text-sm text-[#231F20]/60">No closures planned.</p>}
          {closures.map((c) => (
            <div key={c.id} className={`flex items-center gap-3 p-2 ${c.closure_date < today ? 'opacity-50' : ''}`}>
              <span className="w-40 font-semibold text-[#4A0E14]">
                {new Date(`${c.closure_date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="flex-1 text-sm">{c.note || '-'}</span>
              <Button variant="ghost" aria-label={`Remove closure on ${c.closure_date}`} onClick={() => remove(c)} disabled={busy}>
                <Trash2 className="h-4 w-4 text-[#991b1b]" />
              </Button>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
