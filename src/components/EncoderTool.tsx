import { AlertCircle, ArrowLeftRight, Lock, Trash2, Unlock } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { EncodingMode, ProcessResult } from '../types/devtools';
import { decodeBase64, decodeUrl, encodeBase64, encodeUrl } from '../utils/encodingHelper';
import { CopyButton } from './CopyButton';

type Direction = 'encode' | 'decode';

export function EncoderTool() {
  const [mode, setMode] = useState<EncodingMode>('base64');
  const [direction, setDirection] = useState<Direction>('encode');
  const [preserveFullUrl, setPreserveFullUrl] = useState(false);
  const [input, setInput] = useState('DSB — DevSec Sandbox · pedrocarranza.com 🔐');

  const result: ProcessResult<string> = useMemo(() => {
    if (mode === 'base64') {
      return direction === 'encode' ? encodeBase64(input) : decodeBase64(input);
    }
    return direction === 'encode' ? encodeUrl(input, preserveFullUrl) : decodeUrl(input);
  }, [mode, direction, input, preserveFullUrl]);

  function handleSwap() {
    if (!result.ok) return;
    setInput(result.data);
    setDirection((prev) => (prev === 'encode' ? 'decode' : 'encode'));
  }

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            className="text-lg font-bold tracking-wider text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Base64 & URL Encoder
          </h2>
          <p className="mt-1 text-sm text-muted">
            Conversión bidireccional UTF-8 segura: Base64 estándar, Base64 URL-safe y codificación URI.
          </p>
        </div>

        {/* Selector de modo */}
        <div className="inline-flex rounded-sm border border-border bg-terminal p-1">
          {(['base64', 'url'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-sm px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === m
                  ? 'bg-brand text-white'
                  : 'text-muted hover:text-slate-200'
              }`}
            >
              {m === 'base64' ? 'Base64 · UTF-8' : 'URL · URI'}
            </button>
          ))}
        </div>
      </header>

      {/* Controles de dirección */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDirection('encode')}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold transition ${
              direction === 'encode'
                ? 'bg-brand text-white'
                : 'border border-border bg-panel text-slate-200 hover:bg-border/40'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Codificar
          </button>
          <button
            type="button"
            onClick={() => setDirection('decode')}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold transition ${
              direction === 'decode'
                ? 'bg-brand text-white'
                : 'border border-border bg-panel text-slate-200 hover:bg-border/40'
            }`}
          >
            <Unlock className="h-3.5 w-3.5" />
            Decodificar
          </button>
          <button
            type="button"
            onClick={handleSwap}
            disabled={!result.ok}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-border/40 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Intercambiar
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-status-err/40 hover:text-status-err"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>

        {mode === 'url' && direction === 'encode' && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={preserveFullUrl}
              onChange={(event) => setPreserveFullUrl(event.target.checked)}
              className="h-4 w-4 rounded-sm border-border bg-terminal accent-brand"
            />
            Preservar URL completa (<code className="font-mono">encodeURI</code>)
          </label>
        )}
      </div>

      {/* Editor / Resultado */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="encoder-input"
            className="text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Entrada — {direction === 'encode' ? 'Texto plano' : 'Cadena codificada'}
          </label>
          <textarea
            id="encoder-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
            aria-label="Campo de entrada para codificación o decodificación"
            placeholder={
              mode === 'base64'
                ? 'Texto plano UTF-8 o cadena Base64...'
                : 'https://api.ejemplo.com/recursos?q=valor&lang=es'
            }
            className="font-mono h-72 w-full resize-y rounded border border-border bg-terminal p-4 text-sm text-slate-100 placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">
              Salida — {direction === 'encode' ? 'Codificado' : 'Decodificado'}
            </span>
            <CopyButton value={result.ok ? result.data : ''} />
          </div>

          {result.ok ? (
            <textarea
              readOnly
              aria-label="Resultado de la operación de codificación"
              value={result.data}
              className="font-mono h-72 w-full resize-y rounded border border-border bg-terminal p-4 text-sm text-status-ok focus:outline-none"
            />
          ) : (
            <div
              role="alert"
              className="flex h-72 flex-col items-start justify-start rounded border border-status-err/40 bg-status-err/5 p-4"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-status-err">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Error de procesamiento detectado</span>
              </div>
              <p className="font-mono mt-2 text-xs text-status-err/80">{result.error}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
