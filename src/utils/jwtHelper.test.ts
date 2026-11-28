import { describe, expect, it } from 'vitest';
import { encodeBase64 } from './encodingHelper';
import { decodeJwt } from './jwtHelper';

function toBase64Url(value: unknown): string {
  const encoded = encodeBase64(JSON.stringify(value));
  if (!encoded.ok) {
    throw new Error(encoded.error);
  }
  return encoded.data.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

describe('jwtHelper', () => {
  it('decodifica un JWT válido incluyendo caracteres UTF-8 y prefijo Bearer', () => {
    const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
    const payload = toBase64Url({
      sub: '42',
      name: 'José Ñandú',
      iat: 1_700_000_000,
      exp: 1_700_003_600,
    });
    const token = `Bearer ${header}.${payload}.firma_simulada`;

    const result = decodeJwt(token, 1_700_001_000);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.header).toEqual({ alg: 'HS256', typ: 'JWT' });
      expect(result.data.payload['name']).toBe('José Ñandú');
      expect(result.data.signature).toBe('firma_simulada');
      expect(result.data.expiration).toEqual({
        status: 'valid',
        expiresAtIso: new Date(1_700_003_600 * 1000).toISOString(),
        remainingSeconds: 2600,
      });
    }
  });

  it('detecta tokens expirados y tokens sin claim exp', () => {
    const header = toBase64Url({ alg: 'none' });
    const expiredPayload = toBase64Url({ exp: 1000 });
    const expiredResult = decodeJwt(`${header}.${expiredPayload}.sig`, 1050);

    expect(expiredResult.ok).toBe(true);
    if (expiredResult.ok) {
      expect(expiredResult.data.expiration).toEqual({
        status: 'expired',
        expiresAtIso: new Date(1000 * 1000).toISOString(),
        expiredSinceSeconds: 50,
      });
    }

    const noExpPayload = toBase64Url({ sub: 'anon' });
    const noExpResult = decodeJwt(`${header}.${noExpPayload}.sig`, 1050);
    expect(noExpResult.ok).toBe(true);
    if (noExpResult.ok) {
      expect(noExpResult.data.expiration).toEqual({ status: 'not_set' });
    }
  });

  it('rechaza tokens con estructura inválida o segmentos no-objeto', () => {
    expect(decodeJwt('').ok).toBe(false);
    expect(decodeJwt('solo.dos').ok).toBe(false);

    const header = toBase64Url(['not-an-object']);
    const payload = toBase64Url({ sub: '1' });
    const arrayHeader = decodeJwt(`${header}.${payload}.sig`);
    expect(arrayHeader.ok).toBe(false);
    if (!arrayHeader.ok) {
      expect(arrayHeader.error).toContain('Header inválido');
    }
  });
});
