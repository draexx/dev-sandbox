import { describe, expect, it } from 'vitest';
import { computeAllHashes, computeHash } from './cryptoHelper';

describe('cryptoHelper', () => {
  it('calcula SHA-256 y SHA-512 exactos según vectores estándar NIST', async () => {
    const emptySha256 = await computeHash('', 'SHA-256');
    expect(emptySha256).toEqual({
      ok: true,
      data: {
        algorithm: 'SHA-256',
        hex: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        inputByteLength: 0,
      },
    });

    const abcSha512 = await computeHash('abc', 'SHA-512');
    expect(abcSha512).toEqual({
      ok: true,
      data: {
        algorithm: 'SHA-512',
        hex: 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
        inputByteLength: 3,
      },
    });
  });

  it('calcula ambos hashes UTF-8 simultáneamente con conteo real de bytes', async () => {
    const result = await computeAllHashes('hola 🚀');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data['SHA-256'].hex).toHaveLength(64);
      expect(result.data['SHA-512'].hex).toHaveLength(128);
      // "hola " (5 bytes) + "🚀" (4 bytes UTF-8) = 9 bytes
      expect(result.data['SHA-256'].inputByteLength).toBe(9);
    }
  });
});
