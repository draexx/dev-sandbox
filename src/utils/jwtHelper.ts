import type { DecodedJwt, JwtExpirationInfo, ProcessResult } from '../types/devtools';
import { decodeBase64 } from './encodingHelper';

function parseJsonObjectSegment(
  segment: string,
  label: 'Header' | 'Payload',
): ProcessResult<Record<string, unknown>> {
  if (segment.length === 0 || /\s/.test(segment)) {
    return {
      ok: false,
      error: `${label} inválido: el segmento está vacío o contiene espacios.`,
    };
  }

  const decoded = decodeBase64(segment);
  if (!decoded.ok) {
    return { ok: false, error: `${label}: ${decoded.error}` };
  }

  try {
    const parsed: unknown = JSON.parse(decoded.data);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {
        ok: false,
        error: `${label} inválido: se esperaba un objeto JSON.`,
      };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error de sintaxis JSON';
    return { ok: false, error: `${label} no contiene JSON válido: ${message}` };
  }
}

function timestampClaimToIso(claim: unknown): string | null {
  if (typeof claim !== 'number' || !Number.isFinite(claim)) {
    return null;
  }
  return new Date(claim * 1000).toISOString();
}

function buildExpirationInfo(expClaim: unknown, nowSeconds: number): JwtExpirationInfo {
  if (typeof expClaim !== 'number' || !Number.isFinite(expClaim)) {
    return { status: 'not_set' };
  }

  const expiresAtIso = new Date(expClaim * 1000).toISOString();
  const delta = Math.round(expClaim - nowSeconds);

  if (delta <= 0) {
    return {
      status: 'expired',
      expiresAtIso,
      expiredSinceSeconds: Math.abs(delta),
    };
  }

  return {
    status: 'valid',
    expiresAtIso,
    remainingSeconds: delta,
  };
}

/**
 * Decodifica un token JWT (header.payload.signature) sin verificar firma criptográfica
 * y evalúa los claims estándar de tiempo (iat, nbf, exp).
 */
export function decodeJwt(
  rawToken: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): ProcessResult<DecodedJwt> {
  const trimmed = rawToken.trim().replace(/^Bearer\s+/i, '');
  if (trimmed.length === 0) {
    return { ok: false, error: 'Ingresa un token JWT para decodificar.' };
  }

  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `Formato JWT inválido: se esperaban 3 partes separadas por ".", se encontraron ${parts.length}.`,
    };
  }

  const [headerRaw, payloadRaw, signatureRaw] = parts;

  const headerResult = parseJsonObjectSegment(headerRaw, 'Header');
  if (!headerResult.ok) {
    return headerResult;
  }

  const payloadResult = parseJsonObjectSegment(payloadRaw, 'Payload');
  if (!payloadResult.ok) {
    return payloadResult;
  }

  return {
    ok: true,
    data: {
      header: headerResult.data,
      payload: payloadResult.data,
      signature: signatureRaw,
      issuedAtIso: timestampClaimToIso(payloadResult.data['iat']),
      notBeforeIso: timestampClaimToIso(payloadResult.data['nbf']),
      expiration: buildExpirationInfo(payloadResult.data['exp'], nowSeconds),
    },
  };
}
