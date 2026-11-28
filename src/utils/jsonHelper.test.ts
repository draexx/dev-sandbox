import { describe, expect, it } from 'vitest';
import { formatJson, minifyJson } from './jsonHelper';

describe('jsonHelper', () => {
  it('formatea JSON válido con indentación de 2 y 4 espacios', () => {
    const raw = '{"a":1,"nested":{"b":true}}';

    const twoSpaces = formatJson(raw, 2);
    expect(twoSpaces.ok).toBe(true);
    if (twoSpaces.ok) {
      expect(twoSpaces.data.rootType).toBe('object');
      expect(twoSpaces.data.formatted).toBe('{\n  "a": 1,\n  "nested": {\n    "b": true\n  }\n}');
      expect(twoSpaces.data.byteLength).toBeGreaterThan(0);
    }

    const fourSpaces = formatJson(raw, 4);
    expect(fourSpaces.ok).toBe(true);
    if (fourSpaces.ok) {
      expect(fourSpaces.data.formatted).toContain('    "a": 1');
    }
  });

  it('minifica JSON y detecta tipos raíz array y null', () => {
    const arrResult = minifyJson('[\n  1,\n  2,\n  3\n]');
    expect(arrResult).toEqual({
      ok: true,
      data: {
        formatted: '[1,2,3]',
        rootType: 'array',
        byteLength: 7,
      },
    });

    const nullResult = formatJson('null');
    expect(nullResult.ok).toBe(true);
    if (nullResult.ok) {
      expect(nullResult.data.rootType).toBe('null');
    }
  });

  it('retorna error controlado ante entrada vacía o JSON mal formado', () => {
    const emptyResult = formatJson('   ');
    expect(emptyResult.ok).toBe(false);

    const invalidResult = formatJson('{"a": }');
    expect(invalidResult.ok).toBe(false);
    if (!invalidResult.ok) {
      expect(invalidResult.error).toContain('JSON inválido');
    }
  });
});
