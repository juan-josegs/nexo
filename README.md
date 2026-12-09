# NEXO · Central de héroes

Aplicación frontend completa del Reto 04 (Frontend · Universidad de Caldas), estructurada como monorepo local con dominio compartido, sistema de tokens CSS, laboratorios de Vite/Signals/WASM y aplicación principal en Next.js App Router.

## Despliegue en producción

- **Aplicación web (Vercel):** [https://nexo-virid-two.vercel.app](https://nexo-virid-two.vercel.app)
- **API de referencia (Fly.io):** `[https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2](https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2)`

## Requisitos

- Node.js 22.12 o superior
- npm

## Instalación y ejecución desde cero

1. Clona el repositorio y abre la carpeta `nexo-taller`.
2. Instala las dependencias desde la raíz del proyecto:

```sh
npm ci
```

3. Inicia la aplicación principal (`apps/web`) en desarrollo local:

```sh
NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2 npm --prefix apps/web run dev
```

La aplicación estará disponible en `http://localhost:3000`.

## Verificación, pruebas unitarias y E2E

Desde la raíz del monorepo:

```sh
npm run typecheck
npm run lint
npm test
```

Para ejecutar la prueba de recorrido completo (E2E) con Playwright contra el despliegue en Vercel o en local (requiere instalar el navegador con `npx playwright install chromium` la primera vez):

```sh
NEXO_URL=https://nexo-virid-two.vercel.app NEXO_ALIAS=<tu_alias> NEXO_CLAVE=<tu_clave> npx playwright test
```

## Decisiones técnicas clave

- **Sesión en memoria:** El token JWT y los datos del usuario autenticado se mantienen exclusivamente en memoria mediante React Context (`SesionProveedor`), sin persistir credenciales en `localStorage` ni cookies no seguras. Al recargar el navegador, la sesión se reinicia.
- **Integración REST y GraphQL:** Lectura SSR/SSG de catálogo y detalle de héroes, CRUD autenticado de equipos vía REST, y consulta/asignación de misiones y publicación de coordinadores vía GraphQL (`/graphql`).
- **Control de acceso por rol:** La ruta `/coordinacion` restringe el acceso a usuarios con rol `coordinador` mediante navegación interna y manejo explícito de errores `401` y `403`.
- **Validación y accesibilidad:** Esquemas compartidos con Zod en `packages/dominio`, etiquetas accesibles (`label` / `aria-label` / `role="status"` / `role="alert"`) y verificación automatizada de contraste WCAG AA.

## Estructura del proyecto

```text
nexo-taller/
├── apps/
│   └── web/                  Aplicación principal en Next.js (App Router)
│       ├── app/              Rutas SSR/SSG (/heroes, /formacion, /equipos, /ingresar, /coordinacion)
│       ├── components/       Componentes de UI, filtros, paneles y navegación
│       ├── context/          Estado global en memoria (SesionProveedor, EquipoProveedor)
│       └── lib/              Clientes REST, GraphQL, autenticación y validaciones de respuesta
├── packages/
│   ├── dominio/              Tipos, esquemas Zod, reducers y funciones puras compartidas
│   └── estilos/              Sistema de tokens CSS (primitivos, escalas, semánticos) y contraste WCAG
├── labs/
│   ├── vite/                 Laboratorio inicial React + Vite integrado con WebAssembly
│   └── signals/              Laboratorio de reactividad granular con @preact/signals
├── wasm/                     Módulo fuente en formato textual WebAssembly (potencia.wat)
├── tests/
│   ├── e2e/                  Prueba de recorrido completo con Playwright (recorrido.spec.ts)
│   └── *.test.ts             Pruebas unitarias, contraste WCAG AA y contratos con Vitest
├── scripts/                  Script de verificación de despliegue en producción
├── plantillas/               Plantillas base de referencia del taller
└── docs/                     Evidencias técnicas, instalación, uso de IA y despliegue
```
