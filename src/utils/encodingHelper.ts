import type { ProcessResult } from '../types/devtools';

function extractErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

/** Codifica texto UTF-8 a Base64 estándar sin romper caracteres multibyte. */
export function encodeBase64(input: string): ProcessResult<string> {
  if (input.length === 0) {
    return { ok: false, error: 'Ingresa texto para codificar en Base64.' };
  }

  try {
    const bytes = new TextEncoder().encode(input);
    const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
    return { ok: true, data: btoa(binary) };
  } catch (error: unknown) {
    return {
      ok: false,
      error: `Error al codificar Base64: ${extractErrorMessage(error, 'Error desconocido')}`,
    };
  }
}

/** Decodifica Base64 (estándar o URL-safe) a texto UTF-8 válido. */
export function decodeBase64(input: string): ProcessResult<string> {
  const normalized = input.trim().replace(/\s+/g, '');
  if (normalized.length === 0) {
    return { ok: false, error: 'Ingresa una cadena Base64 para decodificar.' };
  }

  const standardBase64 = normalized.replace(/-/g, '+').replace(/_/g, '/');
  const paddingNeeded = (4 - (standardBase64.length % 4)) % 4;
  const padded = standardBase64 + '='.repeat(paddingNeeded);

  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, data: decoded };
  } catch (error: unknown) {
    return {
      ok: false,
      error: `Base64 inválido: ${extractErrorMessage(error, 'Cadena mal formada')}`,
    };
  }
}

/** Aplica encodeURIComponent (o encodeURI si se especifica modo URL completa). */
export function encodeUrl(input: string, preserveFullUrl = false): ProcessResult<string> {
  if (input.length === 0) {
    return { ok: false, error: 'Ingresa texto o URL para codificar.' };
  }

  try {
    const encoded = preserveFullUrl ? encodeURI(input) : encodeURIComponent(input);
    return { ok: true, data: encoded };
  } catch (error: unknown) {
    return {
      ok: false,
      error: `Error al codificar URL: ${extractErrorMessage(error, 'Caracteres inválidos')}`,
    };
  }
}

/** Decodifica secuencias porcentuales de URL (%20, etc.). */
export function decodeUrl(input: string): ProcessResult<string> {
  if (input.trim().length === 0) {
    return { ok: false, error: 'Ingresa texto codificado para decodificar.' };
  }

  try {
    return { ok: true, data: decodeURIComponent(input) };
  } catch (error: unknown) {
    return {
      ok: false,
      error: `URL inválida: ${extractErrorMessage(error, 'Secuencia % mal formada')}`,
    };
  }
}
