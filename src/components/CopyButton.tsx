import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CopyButtonProps {
  value: string;
  label?: string;
}

export function CopyButton({ value, label = 'Copiar' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value}
      className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-brand/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-status-ok" />
          <span className="text-status-ok">Copiado</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-muted" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
