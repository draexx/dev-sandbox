import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CopyButtonProps {
  value: string;
  label?: string;
}

export function CopyButton({ value, label = 'Copiar' }: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function handleCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value}
      className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-brand/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
    >
      {status === 'copied' ? (
        <>
          <Check className="h-3.5 w-3.5 text-status-ok" />
          <span className="text-status-ok" aria-live="polite">Copiado</span>
        </>
      ) : status === 'error' ? (
        <span className="text-status-err" role="status">
          No se pudo copiar
        </span>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-muted" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
