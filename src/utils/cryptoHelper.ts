import type { HashAlgorithm, HashDigest, ProcessResult } from '../types/devtools';

function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Calcula un hash criptográfico (SHA-256 o SHA-512) usando la Web Crypto API nativa.
 * Acepta cadenas vacías porque el hash de "" es válido y útil en auditorías.
 */
export async function computeHash(
  input: string,
  algorithm: HashAlgorithm,
): Promise<ProcessResult<HashDigest>> {
  if (typeof globalThis.crypto?.subtle?.digest !== 'function') {
    return {
      ok: false,
      error:
        'Web Crypto API no está disponible en este contexto (requiere HTTPS o localhost).',
    };
  }

  try {
    const encodedBytes = new TextEncoder().encode(input);
    const digestBuffer = await globalThis.crypto.subtle.digest(algorithm, encodedBytes);

    return {
      ok: true,
      data: {
        algorithm,
        hex: bufferToHex(digestBuffer),
        inputByteLength: encodedBytes.byteLength,
      },
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error inesperado al calcular hash';
    return { ok: false, error: `Error de Web Crypto (${algorithm}): ${message}` };
  }
}

/** Calcula simultáneamente los resúmenes SHA-256 y SHA-512 de una entrada UTF-8. */
export async function computeAllHashes(
  input: string,
): Promise<ProcessResult<Record<HashAlgorithm, HashDigest>>> {
  const [sha256, sha512] = await Promise.all([
    computeHash(input, 'SHA-256'),
    computeHash(input, 'SHA-512'),
  ]);

  if (!sha256.ok) return sha256;
  if (!sha512.ok) return sha512;

  return {
    ok: true,
    data: {
      'SHA-256': sha256.data,
      'SHA-512': sha512.data,
    },
  };
}
