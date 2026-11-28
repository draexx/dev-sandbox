import { AlertCircle, CheckCircle2, ShieldAlert, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { HashAlgorithm, HashDigest, ProcessResult } from '../types/devtools';
import { computeAllHashes } from '../utils/cryptoHelper';
import { CopyButton } from './CopyButton';

const ALGORITHMS: HashAlgorithm[] = ['SHA-256', 'SHA-512'];

export function CryptoTool() {
  const [input, setInput] = useState('pedrocarranza.com');
  const [uppercase, setUppercase] = useState(false);
  const [expectedHash, setExpectedHash] = useState('');
  const [result, setResult] = useState<ProcessResult<Record<HashAlgorithm, HashDigest>> | null>(
    null,
  );

  useEffect(() => {
    let ignore = false;

    async function runHash() {
      setResult(null);
      const computed = await computeAllHashes(input);
      if (!ignore) {
        setResult(computed);
      }
    }

    void runHash();

    return () => {
      ignore = true;
    };
  }, [input]);

  const normalizedExpected = expectedHash.trim().toLowerCase();
  const matchedAlgorithm: HashAlgorithm | null =
    result?.ok && normalizedExpected.length > 0
      ? (ALGORITHMS.find((algo) => result.data[algo].hex === normalizedExpected) ?? null)
      : null;

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            className="text-lg font-bold tracking-wider text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Crypto Hasher
          </h2>
          <p className="mt-1 text-sm text-muted">
            Resúmenes criptográficos SHA-256 y SHA-512 en paralelo mediante Web Crypto API nativa.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(event) => setUppercase(event.target.checked)}
              className="h-4 w-4 rounded-sm border-border bg-terminal accent-brand"
            />
            Hexadecimal en mayúsculas
          </label>
          <button
            type="button"
            onClick={() => {
              setInput('');
              setExpectedHash('');
            }}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-status-err/40 hover:text-status-err"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>
      </header>

      {/* Entrada */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="crypto-input"
            className="text-xs font-semibold uppercase tracking-widest text-muted"
          >
            Texto de entrada (UTF-8)
          </label>
          {result?.ok && (
            <span className="text-xs text-muted">
              {result.data['SHA-256'].inputByteLength} bytes
            </span>
          )}
        </div>
        <textarea
          id="crypto-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          spellCheck={false}
          aria-label="Texto para calcular resumen criptográfico"
          placeholder="Ingrese el texto cuyo resumen criptográfico desea calcular..."
          className="font-mono h-36 w-full resize-y rounded border border-border bg-terminal p-4 text-sm text-slate-100 placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>

      {result && !result.ok && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded border border-status-err/40 bg-status-err/5 p-4 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-status-err" />
          <span className="text-status-err/90">{result.error}</span>
        </div>
      )}

      {!result && (
        <div className="rounded border border-border bg-panel p-4 text-sm text-muted" role="status">
          Calculando SHA-256 y SHA-512…
        </div>
      )}

      {result?.ok && (
        <div className="flex flex-col gap-4">
          {/* Resultados por algoritmo */}
          {ALGORITHMS.map((algo) => {
            const rawHex = result.data[algo].hex;
            const displayHex = uppercase ? rawHex.toUpperCase() : rawHex;
            const isMatch = matchedAlgorithm === algo;

            return (
              <div
                key={algo}
                className={`rounded border p-4 transition ${
                  isMatch
                    ? 'border-status-ok/50 bg-status-ok/5'
                    : 'border-border bg-terminal'
                }`}
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-bold uppercase tracking-widest text-brand"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {algo}
                    </span>
                    <span className="rounded-sm bg-panel px-2 py-0.5 text-[11px] text-muted">
                      {rawHex.length * 4} bits
                    </span>
                    {isMatch && (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-status-ok/15 px-2 py-0.5 text-[11px] font-semibold text-status-ok">
                        <CheckCircle2 className="h-3 w-3" />
                        Coincidencia verificada
                      </span>
                    )}
                  </div>
                  <CopyButton value={displayHex} />
                </div>
                <p className="font-mono break-all text-xs leading-relaxed text-status-ok">
                  {displayHex}
                </p>
              </div>
            );
          })}

          {/* Verificador de integridad */}
          <div className="rounded border border-border bg-panel p-4">
            <label
              htmlFor="expected-hash"
              className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted"
            >
              Verificador de integridad — comparación contra hash de referencia
            </label>
            <input
              id="expected-hash"
              type="text"
              value={expectedHash}
              onChange={(event) => setExpectedHash(event.target.value)}
              spellCheck={false}
              aria-label="Hash de referencia para verificar integridad"
              placeholder="Ingrese un hash SHA-256 o SHA-512 para comparación directa..."
              className="font-mono w-full rounded-sm border border-border bg-terminal px-3.5 py-2 text-xs text-slate-100 placeholder:text-muted focus:border-brand focus:outline-none"
            />
            {normalizedExpected.length > 0 && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs">
                {matchedAlgorithm ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-status-ok" />
                    <span className="font-semibold text-status-ok">
                      Integridad verificada · coincidencia exacta con {matchedAlgorithm}.
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-4 w-4 text-status-err" />
                    <span className="font-semibold text-status-err">
                      Sin coincidencia — el hash no corresponde a SHA-256 ni SHA-512 del input actual.
                    </span>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
