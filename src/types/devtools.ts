/** Identificadores de las herramientas disponibles en DSB. */
export type ToolId = 'json' | 'jwt' | 'base64' | 'hash';

/**
 * Unión discriminada para representar resultados de operaciones puras
 * sin depender de excepciones no controladas en la capa de UI.
 */
export type ProcessResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/** Metadatos útiles tras validar o formatear un payload JSON. */
export interface JsonOutput {
  formatted: string;
  rootType: 'object' | 'array' | 'primitive' | 'null';
  byteLength: number;
}

/** Estado temporal de un token JWT respecto al reloj actual. */
export type JwtExpirationInfo =
  | { status: 'valid'; expiresAtIso: string; remainingSeconds: number }
  | { status: 'expired'; expiresAtIso: string; expiredSinceSeconds: number }
  | { status: 'not_set' };

/** Estructura decodificada de un JSON Web Token. */
export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  issuedAtIso: string | null;
  notBeforeIso: string | null;
  expiration: JwtExpirationInfo;
}

/** Modos soportados por la herramienta de codificación/decodificación. */
export type EncodingMode = 'base64' | 'url';

/** Algoritmos soportados por Crypto Hasher mediante Web Crypto API. */
export type HashAlgorithm = 'SHA-256' | 'SHA-512';

/** Resultado de un cálculo criptográfico de resumen (hash). */
export interface HashDigest {
  algorithm: HashAlgorithm;
  hex: string;
  inputByteLength: number;
}
