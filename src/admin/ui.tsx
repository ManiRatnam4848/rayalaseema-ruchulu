import { createContext, useCallback, useContext, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }) {
  const styles = {
    primary: 'bg-[#4A0E14] text-[#FAF7F2] hover:bg-[#3A0A0F] border border-[#4A0E14]',
    secondary: 'bg-white text-[#4A0E14] hover:bg-[#F5F1E8] border border-[#4A0E14]/30',
    danger: 'bg-white text-[#991b1b] hover:bg-red-50 border border-[#991b1b]/40',
    ghost: 'bg-transparent text-[#4A0E14] hover:bg-[#4A0E14]/5 border border-transparent',
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B3E] ${styles} ${className}`}
    />
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-[#4A0E14]/80">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-[#231F20]/60">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-[#991b1b]">{error}</span>}
    </label>
  );
}

export const inputClass =
  'w-full rounded-lg border border-[#4A0E14]/25 bg-white px-3 py-2 text-sm text-[#231F20] focus:border-[#4A0E14] focus:outline-none focus:ring-2 focus:ring-[#C59B3E]/30';

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ''}`} />;
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B3E] ${
        checked ? 'bg-[#2F7D4A]' : 'bg-[#231F20]/25'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}
      />
    </button>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-[#4A0E14]/12 bg-white p-4 sm:p-5 ${className}`}>{children}</div>;
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-[#991b1b]/30 bg-red-50 px-3 py-2 text-sm text-[#991b1b]">
      {message}
    </p>
  );
}

// ---------------------------------------------------------------------------
// Toasts: short "Saved" / "Could not save" messages at the bottom of the screen
// ---------------------------------------------------------------------------

interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'error';
}

const ToastContext = createContext<(text: string, tone?: 'ok' | 'error') => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const show = useCallback((text: string, tone: 'ok' | 'error' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), tone === 'error' ? 6000 : 2500);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg ${
              t.tone === 'ok' ? 'bg-[#1F5135] text-white' : 'bg-[#991b1b] text-white'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
