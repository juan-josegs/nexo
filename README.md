# NEXO · Central de héroes

Aplicación frontend completa del Reto 04 (Frontend · Universidad de Caldas), estructurada como monorepo local con dominio compartido, sistema de tokens CSS, laboratorios de Vite/Signals/WASM y aplicación principal en Next.js App Router.

## Requisitos

- Node.js 22.12 o superior
- npm

## Instalación y ejecución desde cero

1. Clona el repositorio y abre la carpeta `nexo-taller` en VS Code.
2. Instala las dependencias desde la raíz del proyecto:

```sh
npm ci
```

## Estructura del proyecto

nexo-taller/
apps/web/ Aplicación principal en Next.js (App Router, SSR/SSG, REST, GraphQL)
packages/dominio/ Tipos, validación Zod, reducers y funciones puras compartidas
packages/estilos/ Sistema de tokens CSS (primitivos, escalas, semánticos, base) y contraste WCAG
labs/vite/ Laboratorio inicial React + Vite integrado con WebAssembly
labs/signals/ Laboratorio de reactividad granular con @preact/signals
wasm/ Módulo fuente en formato textual WebAssembly (potencia.wat)
tests/ Suite de pruebas unitarias, contraste AA y contratos
scripts/ Script de verificación de despliegue en producción
plantillas/ Plantillas base de referencia del taller
docs/ Evidencias técnicas, instalación, uso de IA y despliegue
