import { describe, expect, it } from 'vitest';
import { decodeBase64, decodeUrl, encodeBase64, encodeUrl } from './encodingHelper';

describe('encodingHelper', () => {
  it('codifica y decodifica Base64 preservando emojis y tildes UTF-8', () => {
    const original = 'Programación en TypeScript 🚀 áéíóú ñ';
    const encoded = encodeBase64(original);
    expect(encoded.ok).toBe(true);

    if (encoded.ok) {
      const decoded = decodeBase64(encoded.data);
      expect(decoded).toEqual({ ok: true, data: original });
    }
  });

  it('maneja Base64 URL-safe y rechaza Base64 corrupto', () => {
    const urlSafe = decodeBase64('eyJhbGciOiJIUzI1NiJ9');
    expect(urlSafe).toEqual({ ok: true, data: '{"alg":"HS256"}' });

    const invalid = decodeBase64('@@@no-es-base64@@@');
    expect(invalid.ok).toBe(false);
  });

  it('codifica y decodifica URLs en modo componente y modo URL completa', () => {
    const query = 'hola mundo & café=100%';
    const encodedComponent = encodeUrl(query, false);
    expect(encodedComponent).toEqual({
      ok: true,
      data: 'hola%20mundo%20%26%20caf%C3%A9%3D100%25',
    });

    if (encodedComponent.ok) {
      expect(decodeUrl(encodedComponent.data)).toEqual({ ok: true, data: query });
    }

    const fullUrl = 'https://ejemplo.com/ruta con espacios?a=1&b=2';
    const encodedFull = encodeUrl(fullUrl, true);
    expect(encodedFull).toEqual({
      ok: true,
      data: 'https://ejemplo.com/ruta%20con%20espacios?a=1&b=2',
    });
  });

  it('retorna error controlado con secuencias porcentuales mal formadas', () => {
    const badUrl = decodeUrl('%E0%A4%A');
    expect(badUrl.ok).toBe(false);
  });
});
