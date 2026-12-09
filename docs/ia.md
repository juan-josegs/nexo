# Registro de IA

## Uso 1

Problema: Sanitizar una lista externa o selección importada de identificadores de héroes (`normalizarIds`) garantizando que solo pasen enteros positivos únicos sin mutar la entrada.
Prompt sin datos privados: "Implementa normalizarIds(valor: unknown): number[] que reciba una entrada desconocida y devuelva solo IDs enteros positivos sin duplicados ni mutación."
Fragmento recibido: `valor.map(Number).filter(Boolean)`
Cambio tras revisión: Se rechazó la implementación sugerida y se reescribió verificando explícitamente `Array.isArray(valor)`, `typeof elemento === "number"`, `Number.isInteger(elemento)`, `elemento > 0` y deduplicación con `Set<number>`. La propuesta original lanzaba `TypeError` si `valor` no era un arreglo, convertía strings (`"2"`) y booleanos (`true`) mediante coerción implícita con `Number`, dejaba pasar negativos (`-3`) y decimales (`1.5`) al ser truthy en `filter(Boolean)`, y conservaba duplicados.
Prueba ejecutada y resultado: `npx vitest run` sobre `tests/normalizarIds.test.ts` — `[2, "2", 0, -3, 1.5, true, 2, 9]` produce `[2, 9]`; entradas no-array devuelven `[]`; el arreglo original permanece inmutado.

## Uso 2

Problema: Diseño de caché en memoria con deduplicación de promesas en vuelo e invalidación segura ante condiciones de carrera en `apps/web/lib/cacheCatalogo.ts`.
Prompt: "Estructura una caché genérica en TypeScript para lecturas públicas asíncronas donde dos llamadas simultáneas reutilicen la misma promesa pendiente y una invalidación descarte lecturas en curso."
Revisión: Se incorporó un contador incremental (`generacion`) para asegurar que si una petición rechaza o finaliza después de llamar a `invalidar()`, no limpie ni sobrescriba la caché de una generación posterior, y se restringió su uso exclusivamente al catálogo público (`FiltrosCatalogo.tsx`), nunca a rutas privadas con sesión.
Prueba: `npm run build && npm start` en `apps/web` y verificación en DevTools Network: dos llamadas paralelas a `obtener()` emitieron 1 sola petición HTTP y `invalidar()` forzó recarga limpia.

## Uso 3

Problema: Validación en tiempo de ejecución (_type narrowing_) de respuestas JSON de equipos procedentes de la API REST en `apps/web/lib/respuestaEquipo.ts`.
Prompt: "Escribe un type guard en TypeScript estricto para validar la estructura de un objeto Equipo recibido como unknown desde fetch antes de actualizar el estado."
Revisión: Se ajustaron las comprobaciones de campos opcionales y arreglos internos (`heroes` / `integrantes`) para que cualquier payload malformado lance un error descriptivo controlado en lugar de provocar fallos en renderizado.
Prueba: `npm run typecheck` y pruebas de envío/lectura en `/equipos` con `PanelEquipo.tsx`.

## Sugerencia rechazada

Propuesta: Usar `valor.map(Number).filter(Boolean)` para normalizar identificadores y aplicarlo dentro de la transformación del esquema de formulario (`equipoSchema`).
Motivo técnico: Primero, `map(Number).filter(Boolean)` rompe el contrato de tipos al coaccionar strings y booleanos y admitir negativos y flotantes. Segundo, sanitizar silenciosamente datos inválidos dentro del formulario ocultaría errores de entrada del usuario en lugar de reportarlos mediante Zod; la normalización debe aplicarse únicamente al importar selecciones externas.
