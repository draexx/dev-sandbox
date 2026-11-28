import { AlertCircle, CheckCircle2, Clock, ShieldAlert, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { encodeBase64 } from '../utils/encodingHelper';
import { decodeJwt } from '../utils/jwtHelper';
import { CopyButton } from './CopyButton';

function toBase64Url(text: string): string {
  const encoded = encodeBase64(text);
  if (!encoded.ok) return '';
  return encoded.data.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function buildSampleJwt(): string {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = toBase64Url(
    JSON.stringify({
      sub: 'usr_94821',
      name: 'Ada Lovelace',
      role: 'admin',
      iss: 'pedrocarranza.com',
      iat: now - 300,
      exp: now + 3600,
    }),
  );
  return `${header}.${payload}.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`;
}

export function JwtTool() {
  const [tokenInput, setTokenInput] = useState<string>(() => buildSampleJwt());
  const result = useMemo(() => decodeJwt(tokenInput), [tokenInput]);

  function handleLoadSample() {
    setTokenInput(buildSampleJwt());
  }

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            className="text-lg font-bold tracking-wider text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            JWT Inspector
          </h2>
          <p className="mt-1 text-sm text-muted">
            Decodificación local de Header y Payload con evaluación de claims temporales (iat · nbf · exp).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="rounded-sm border border-border bg-panel px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-brand/40 hover:text-white"
          >
            Generar muestra
          </button>
          <button
            type="button"
            onClick={() => setTokenInput('')}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-panel px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-status-err/40 hover:text-status-err"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>
      </header>

      {/* Input del token */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="jwt-input"
          className="text-xs font-semibold uppercase tracking-widest text-muted"
        >
          Token JWT (acepta prefijo Bearer)
        </label>
        <textarea
          id="jwt-input"
          value={tokenInput}
          onChange={(event) => setTokenInput(event.target.value)}
          spellCheck={false}
          aria-label="Campo de entrada para token JWT"
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          className="font-mono h-28 w-full resize-y rounded border border-border bg-terminal p-4 text-sm text-status-wrn placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>

      {!result.ok ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded border border-status-err/40 bg-status-err/5 p-4 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-status-err" />
          <span className="text-status-err/90">{result.error}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Estado de vigencia */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-border bg-panel px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              {result.data.expiration.status === 'valid' && (
                <>
                  <CheckCircle2 className="h-4 w-4 text-status-ok" />
                  <span className="font-semibold text-status-ok">
                    Temporalmente vigente — expira en {result.data.expiration.remainingSeconds}s
                  </span>
                </>
              )}
              {result.data.expiration.status === 'expired' && (
                <>
                  <ShieldAlert className="h-4 w-4 text-status-err" />
                  <span className="font-semibold text-status-err">
                    Token expirado — hace {result.data.expiration.expiredSinceSeconds}s
                  </span>
                </>
              )}
              {result.data.expiration.status === 'not_set' && (
                <>
                  <Clock className="h-4 w-4 text-status-wrn" />
                  <span className="font-semibold text-status-wrn">Claim exp no definido</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-3 text-muted">
              {result.data.issuedAtIso && (
                <span>
                  <strong className="text-slate-300">iat:</strong> {result.data.issuedAtIso}
                </span>
              )}
              {result.data.notBeforeIso && (
                <span>
                  <strong className="text-slate-300">nbf:</strong> {result.data.notBeforeIso}
                </span>
              )}
              {result.data.expiration.status !== 'not_set' && (
                <span>
                  <strong className="text-slate-300">exp:</strong>{' '}
                  {result.data.expiration.expiresAtIso}
                </span>
              )}
            </div>
          </div>

          {/* Header y Payload */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand">
                  Header — Algoritmo & Tipo
                </span>
                <CopyButton value={JSON.stringify(result.data.header, null, 2)} />
              </div>
              <pre
                aria-label="JWT Header decodificado"
                className="font-mono h-56 overflow-auto rounded border border-border bg-terminal p-4 text-sm text-brand"
              >
                <code>{JSON.stringify(result.data.header, null, 2)}</code>
              </pre>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-status-ok">
                  Payload — Claims
                </span>
                <CopyButton value={JSON.stringify(result.data.payload, null, 2)} />
              </div>
              <pre
                aria-label="JWT Payload decodificado"
                className="font-mono h-56 overflow-auto rounded border border-border bg-terminal p-4 text-sm text-status-ok"
              >
                <code>{JSON.stringify(result.data.payload, null, 2)}</code>
              </pre>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-status-wrn">
            La vigencia temporal no valida la firma. Este inspector no comprueba autenticidad,
            emisor ni audiencia.
          </p>

          {/* Firma */}
          <div className="rounded border border-border bg-terminal p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                Signature — sin verificación criptográfica en cliente
              </span>
              <CopyButton value={result.data.signature} />
            </div>
            <p className="font-mono break-all text-xs text-slate-300">
              {result.data.signature || '(firma vacía)'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
