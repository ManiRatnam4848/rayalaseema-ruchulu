import { useEffect, useState } from 'react';
import { loadSettings, saveSettings, type Settings } from './adminApi';
import { Button, Card, ErrorBox, Field, TextInput, useToast } from './ui';

/** Checks the restaurant details form. Returns field errors (empty = OK). */
export function checkSettings(s: Settings): Partial<Record<keyof Settings, string>> {
  const errors: Partial<Record<keyof Settings, string>> = {};
  if (!s.name.trim()) errors.name = 'Please enter the restaurant name.';
  if (!s.address.trim()) errors.address = 'Please enter the address.';
  if (s.phone.replace(/\D/g, '').length < 10) errors.phone = 'Enter a 10-digit phone number, e.g. (972) 704-3192.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) errors.email = 'Enter a valid email address.';
  for (const key of ['order_online_url', 'facebook_url', 'instagram_url', 'maps_url'] as const) {
    const value = s[key].trim();
    if (value && !/^https:\/\/\S+$/.test(value)) errors[key] = 'Links must start with https://';
  }
  return errors;
}

const FIELDS: { key: keyof Settings; label: string; hint?: string }[] = [
  { key: 'name', label: 'Restaurant name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'address', label: 'Address', hint: 'Shown on the website and used for the map.' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email', hint: 'Shown on the website. Catering notifications are set separately.' },
  { key: 'order_online_url', label: 'Online ordering link', hint: 'Where "Order Online" buttons go (your Square page).' },
  { key: 'maps_url', label: 'Google Maps link', hint: 'Where "Get Directions" goes.' },
  { key: 'map_embed_query', label: 'Map search text', hint: 'What the embedded map searches for, e.g. the restaurant name and address.' },
  { key: 'facebook_url', label: 'Facebook page link' },
  { key: 'instagram_url', label: 'Instagram link' },
];

export function DetailsTab() {
  const toast = useToast();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Settings, string>>>({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadSettings()
      .then(setSettings)
      .catch((e) => setLoadError(e instanceof Error ? e.message : String(e)));
  }, []);

  const save = async () => {
    if (!settings) return;
    const trimmed = Object.fromEntries(Object.entries(settings).map(([k, v]) => [k, v.trim()])) as Settings;
    const found = checkSettings(trimmed);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await saveSettings(trimmed);
      setSettings(trimmed);
      toast('Restaurant details saved');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">Restaurant details</h1>
        <p className="text-sm text-[#231F20]/65">Contact details and links shown across the website.</p>
      </div>
      <ErrorBox message={loadError} />
      {settings && (
        <Card className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map(({ key, label, hint }) => (
            <Field key={key} label={label} hint={hint} error={errors[key]}>
              <TextInput value={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} />
            </Field>
          ))}
        </Card>
      )}
      <Button onClick={save} disabled={busy || !settings}>
        {busy ? 'Saving…' : 'Save details'}
      </Button>
    </div>
  );
}
