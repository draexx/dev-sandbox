import type { JsonOutput, ProcessResult } from '../types/devtools';

function extractErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function detectRootType(value: unknown): JsonOutput['rootType'] {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return 'object';
  return 'primitive';
}

function getUtf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

function parseJsonInput(input: string): ProcessResult<unknown> {
  if (input.trim().length === 0) {
    return { ok: false, error: 'Ingresa un contenido JSON para procesar.' };
  }

  try {
    const parsed: unknown = JSON.parse(input);
    return { ok: true, data: parsed };
  } catch (error: unknown) {
    return {
      ok: false,
      error: `JSON inválido: ${extractErrorMessage(error, 'Error de sintaxis desconocido')}`,
    };
  }
}

/** Formatea y valida una cadena JSON con la indentación indicada. */
export function formatJson(input: string, indent = 2): ProcessResult<JsonOutput> {
  const parsedResult = parseJsonInput(input);
  if (!parsedResult.ok) {
    return parsedResult;
  }

  const formatted = JSON.stringify(parsedResult.data, null, indent);
  return {
    ok: true,
    data: {
      formatted,
      rootType: detectRootType(parsedResult.data),
      byteLength: getUtf8ByteLength(formatted),
    },
  };
}

/** Minifica una cadena JSON eliminando espacios y saltos de línea innecesarios. */
export function minifyJson(input: string): ProcessResult<JsonOutput> {
  const parsedResult = parseJsonInput(input);
  if (!parsedResult.ok) {
    return parsedResult;
  }

  const formatted = JSON.stringify(parsedResult.data);
  return {
    ok: true,
    data: {
      formatted,
      rootType: detectRootType(parsedResult.data),
      byteLength: getUtf8ByteLength(formatted),
    },
  };
}
