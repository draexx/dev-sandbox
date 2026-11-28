import { AlertCircle, Minimize2, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { JsonOutput, ProcessResult } from '../types/devtools';
import { formatJson, minifyJson } from '../utils/jsonHelper';
import { CopyButton } from './CopyButton';

const SAMPLE_JSON = `{
  "service": "dsb-audit-api",
  "version": "1.0.0",
  "environment": "production",
  "auth": {
    "strategy": "jwt-bearer",
    "tokenExpirySec": 3600
  },
  "features": ["json-formatter", "jwt-inspector", "base64-url", "crypto-hasher"],
  "limits": {
    "maxPayloadKb": 512,
    "timeoutMs": 3000
  }
}`;

export function JsonTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [result, setResult] = useState<ProcessResult<JsonOutput>>(() => formatJson(SAMPLE_JSON, 2));
  const [analyzedInput, setAnalyzedInput] = useState(SAMPLE_JSON);
  const isStale = input !== analyzedInput;

  function handleFormat(indent: number) {
    setResult(formatJson(input, indent));
    setAnalyzedInput(input);
  }

  function handleMinify() {
    setResult(minifyJson(input));
    setAnalyzedInput(input);
  }

  function handleClear() {
    setInput('');
    setResult({ ok: false, error: 'Sin contenido. Ingrese un payload JSON para iniciar el análisis.' });
    setAnalyzedInput('');
  }

  function handleLoadSample() {
    setInput(SAMPLE_JSON);
    setResult(formatJson(SAMPLE_JSON, 2));
    setAnalyzedInput(SAMPLE_JSON);
  }

  const outputText = result.ok && !isStale ? result.data.formatted : '';

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            className="text-lg font-bold tracking-wider text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            JSON Formatter & Validator
          </h2>
          <p className="mt-1 text-sm text-muted">
            Validación de sintaxis, formateo con indentación configurable y minificación de payloads.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="rounded-sm border border-border bg-panel px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-brand/40 hover:text-white"
          >
            Cargar muestra
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-status-err/40 hover:text-status-err"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>
      </header>

      {/* Acciones */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleFormat(2)}
          className="inline-flex items-center gap-1.5 rounded-sm bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-dim"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Formatear · 2 esp.
        </button>
        <button
          type="button"
          onClick={() => handleFormat(4)}
          className="inline-flex items-center gap-1.5 rounded-sm border border-brand/40 bg-brand/10 px-3.5 py-2 text-xs font-semibold text-brand transition hover:bg-brand/20"
        >
          Formatear · 4 esp.
        </button>
        <button
          type="button"
          onClick={handleMinify}
          className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-border/40"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          Minificar
        </button>
      </div>

      {/* Editor / Resultado */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="json-input"
            className="text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Payload de entrada
          </label>
          <textarea
            id="json-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
            aria-label="Editor de payload JSON"
            placeholder='{"clave": "valor"}'
            className="font-mono h-80 w-full resize-y rounded border border-border bg-terminal p-4 text-sm text-slate-100 placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">
              Resultado
            </span>
            <div className="flex items-center gap-2">
              {result.ok && !isStale && (
                <span className="rounded-sm bg-panel px-2 py-0.5 text-[11px] font-medium text-status-ok">
                  {result.data.rootType} · {result.data.byteLength} B
                </span>
              )}
              <CopyButton value={outputText} />
            </div>
          </div>

          {isStale ? (
            <div
              className="flex h-80 items-start rounded border border-status-wrn/40 bg-status-wrn/5 p-4 text-sm text-status-wrn"
              role="status"
            >
              El contenido cambió. Selecciona Formatear o Minificar para actualizar el resultado.
            </div>
          ) : result.ok ? (
            <pre
              aria-label="JSON formateado"
              className="font-mono h-80 w-full overflow-auto rounded border border-border bg-terminal p-4 text-sm text-status-ok"
            >
              <code>{result.data.formatted}</code>
            </pre>
          ) : (
            <div
              role="alert"
              className="flex h-80 flex-col items-start justify-start rounded border border-status-err/40 bg-status-err/5 p-4"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-status-err">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{input.trim() ? 'Error de sintaxis detectado' : 'Contenido requerido'}</span>
              </div>
              <p className="font-mono mt-2 text-xs leading-relaxed text-status-err/80">
                {result.error}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
