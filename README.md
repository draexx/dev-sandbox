# DSB — DevSec Sandbox

> **Suite de auditoría técnica del lado del cliente** — Sin backend, sin telemetría, sin transmisión de datos por red.
>
> Un proyecto de [Pedro Carranza](https://pedrocarranza.com) · Software Strategist & Engineer

---

## Propósito estratégico

DSB centraliza las operaciones de inspección y transformación de datos más frecuentes en ciclos de desarrollo y auditoría de seguridad, eliminando la dependencia de servicios externos que implican transmisión de información sensible. Toda la ejecución ocurre dentro del motor del navegador mediante APIs nativas del estándar Web.

El objetivo no es simplificar: es **reducir la superficie de riesgo** en flujos de trabajo donde los datos de producción —tokens de autenticación, payloads de API, hashes de integridad— no deben salir del perímetro del desarrollador.

---

## Módulos de auditoría

### JSON Formatter & Validator
Valida la sintaxis de un payload JSON con detección de error posicional, formatea con indentación configurable (2 ó 4 espacios) y minifica para transmisión optimizada. Expone tipo de raíz (`object`, `array`, `primitive`, `null`) y peso en bytes UTF-8.

### JWT Inspector
Decodifica localmente el `Header` y `Payload` de un JSON Web Token sin verificación criptográfica de firma. Evalúa los claims temporales estándar (`iat`, `nbf`, `exp`) contra el reloj del sistema y calcula el delta de vigencia o expiración en segundos. Acepta prefijo `Bearer`.

### Base64 & URL Encoder
Convierte texto UTF-8 a Base64 estándar y Base64 URL-safe (RFC 4648), y ejecuta codificación/decodificación de componentes URI (`encodeURIComponent`) o de URL completa (`encodeURI`). Preserva correctamente caracteres multibyte y emojis.

### Crypto Hasher
Genera resúmenes criptográficos `SHA-256` y `SHA-512` en paralelo mediante la **Web Crypto API** nativa (`crypto.subtle.digest`). Incluye verificador de integridad por comparación directa contra un hash de referencia, con detección automática del algoritmo coincidente.

---

## Stack técnico

| Capa | Tecnología | Rol |
|---|---|---|
| Bundler | Vite 8 + Rolldown | Compilación y HMR de desarrollo |
| UI | React 19 (StrictMode) | Renderizado declarativo por componente |
| Tipado | TypeScript 7 — Strict Mode | Sin `any`; resultados vía Discriminated Unions |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`) | Utility-first, sin CSS externo en runtime |
| Iconografía | Lucide React | Sistema de iconos consistente y tree-shakeable |
| Linter | Oxlint | Análisis estático rápido con reglas React y TS |
| Testing | Vitest 5 | Pruebas unitarias sobre lógica pura (utils) |

---

## Principios de arquitectura

- **Discriminated Unions como contrato de resultado.** Todas las funciones de utilidad retornan `ProcessResult<T>` (`{ ok: true; data: T } | { ok: false; error: string }`), eliminando el manejo implícito de excepciones en la capa de presentación.
- **Separación estricta de capas.** La lógica de transformación (`src/utils/`) no importa React ni DOM. Los componentes consumen resultados tipados, nunca manipulan datos brutos.
- **Zero-dependency runtime para criptografía.** `Crypto Hasher` utiliza exclusivamente `globalThis.crypto.subtle`, disponible en todos los navegadores modernos bajo HTTPS y `localhost`.
- **Inmutabilidad de entrada.** Ningún módulo modifica el estado del input original; cada operación produce una nueva cadena de resultado.

---

## Estructura del proyecto

```
dev-sandbox/
├── src/
│   ├── components/        # Componentes de presentación por herramienta
│   │   ├── CopyButton.tsx
│   │   ├── CryptoTool.tsx
│   │   ├── EncoderTool.tsx
│   │   ├── JsonTool.tsx
│   │   ├── JwtTool.tsx
│   │   └── Sidebar.tsx
│   ├── types/
│   │   └── devtools.ts    # Contratos de tipo compartidos (ToolId, ProcessResult, etc.)
│   ├── utils/             # Lógica pura + tests unitarios
│   │   ├── cryptoHelper.ts / .test.ts
│   │   ├── encodingHelper.ts / .test.ts
│   │   ├── jsonHelper.ts / .test.ts
│   │   └── jwtHelper.ts / .test.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── vite.config.ts
├── tsconfig.app.json      # strict: true + noUnusedLocals + erasableSyntaxOnly
└── package.json
```

---

## Ejecución local

**Requisitos previos:** Node.js ≥ 22 · pnpm ≥ 9

```bash
# Instalar dependencias
pnpm install

# Servidor de desarrollo con HMR
pnpm dev

# Verificación de tipos + build de producción
pnpm build

# Suite de pruebas unitarias (modo CI)
pnpm test

# Pruebas en modo watch
pnpm test:watch

# Análisis estático
pnpm lint
```

El build de producción genera artefactos en `dist/` sin dependencia de servidor; la aplicación es desplegable como sitio estático en cualquier CDN.

---

## Garantías de privacidad

Ningún dato procesado en DSB abandona el contexto de ejecución del navegador. No existe ningún endpoint externo, ningún colector de analytics, ningún worker de red. Esta garantía es verificable inspeccionando el tráfico de red en DevTools: el único recurso remoto son los assets estáticos de la propia aplicación.

---

## Contribución

Este repositorio sigue el estándar de flujo de trabajo de [pedrocarranza.com](https://pedrocarranza.com). Los pull requests deben pasar `pnpm lint && pnpm test && pnpm build` sin advertencias antes de ser considerados para revisión.

---

<sub>**DSB — DevSec Sandbox** · Desarrollado por [Pedro Carranza](https://pedrocarranza.com) · Licencia MIT</sub>
