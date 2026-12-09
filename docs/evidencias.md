# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

Archivo y símbolo: `package.json` (`scripts.typecheck`, `scripts.dev`, `dependencies.zod`)
Prueba o captura: Ejecución de `npm install` y `npm run typecheck` sin errores desde la raíz del proyecto.
Qué aprendí: A gestionar dependencias compartidas en un monorepo local y centralizar scripts de verificación estática y desarrollo para asegurar reproducibilidad.
Pendiente: Configurar scripts de pruebas automatizadas (`npm test`) y construcción de producción al integrar `apps/web`.

## Módulo 4 · Primer proyecto React y Vite

Archivo y símbolo: `labs/vite/src/main.tsx`, `labs/vite/src/App.tsx` (`App`), `labs/vite/src/TarjetaHeroe.tsx` (`TarjetaHeroe`)
Prueba o captura: Servidor local levantado con `npm run dev` en `localhost:5173` renderizando el catálogo de héroes.
Qué aprendí: A estructurar una interfaz en React separando el componente contenedor (`App`) del componente presentacional (`TarjetaHeroe`) mediante `props` tipadas en TSX.
Pendiente: Migrar el laboratorio hacia `apps/web` en Next.js cuando se aborden meta-frameworks.

## Módulo 3 · TypeScript profundizado

Archivo y símbolo: `packages/dominio/estado.ts` (`EstadoCarga<T>`, `HeroeSchema`, `CatalogoRespuestaSchema`)
Prueba o captura: `npm run typecheck` aprobado y rechazo controlado cuando la respuesta de red no cumple el esquema esperado (ej. `coste` como string).
Qué aprendí: A eliminar estados imposibles en la UI mediante uniones discriminadas (`estado: "cargando" | "error" | "listo"`) y a validar datos externos no confiables en tiempo de ejecución con Zod (`safeParse`).
Pendiente: Extender los esquemas de validación Zod para los endpoints de escritura (`POST`/`PUT`) y sesiones de la API v2.

## Módulo 3 · Funciones flecha y anónimas

Archivo y símbolo: `packages/dominio/filtrar.ts` (`filtrarHeroes`), `labs/vite/src/App.tsx` (`visibles`)
Prueba o captura: Búsqueda de `"BRUMA"` muestra únicamente a Bruma; cadena vacía retorna el catálogo completo; texto inexistente devuelve arreglo vacío.
Qué aprendí: A extraer lógica de negocio como funciones puras usando callbacks anónimos en `.filter()` y calcular listas filtradas como estado derivado durante el render sin duplicar estados.
Pendiente: Añadir filtros combinados por rol y facción compartibles por URL en la aplicación principal.

## Módulo 3 · Recorrer arrays y objetos

Archivo y símbolo: `packages/dominio/resumir.ts` (`resumirEquipo`)
Prueba o captura: Equipo vacío devuelve `{ coste: 0, potencia: 0, roles: [] }`; equipo de 3 héroes devuelve `coste: 90`, `potencia: 211` y `roles` sin duplicados.
Qué aprendí: A agregar colecciones con `.reduce()` partiendo de un acumulador seguro en `0`, calcular promedios redondeados con `Math.round()` y deduplicar propiedades proyectadas combinando `.map()` y `new Set()`.
Pendiente: Validar el resumen del equipo contra el presupuesto y roles requeridos de una misión seleccionada.

## Módulo 3 · Spread y rest

Archivo y símbolo: `packages/dominio/reclutar.ts` (`reclutar`, `sumarCreditos`)
Prueba o captura: Intentar reclutar un quinto héroe o uno con `id` repetido retorna el arreglo original sin cambios; `sumarCreditos(20, 30, 40)` retorna `90`.
Qué aprendí: A actualizar arreglos de forma inmutable con el operador spread (`[...equipo, heroe]`) para no romper la detección de cambios de React, y a recibir argumentos variables como arreglo mediante parámetros rest (`...costes`).
Pendiente: Conectar la transición completa del equipo (añadir, quitar y limpiar) a un reducer centralizado.

## Módulo 3 · JavaScript moderno

Archivo y símbolo: `packages/dominio/etiqueta.ts` (`etiquetaMision`)
Prueba o captura: `etiquetaMision()` devuelve `"Sin misión"` y `100`; `etiquetaMision({ nombre: "", presupuesto: 0 })` conserva `""` y `0`.
Qué aprendí: A usar encadenamiento opcional (`?.`) junto con coalescencia nula (`??`) para asignar valores por defecto solo ante `null` o `undefined`, evitando sobrescribir valores falsy válidos como `0` o cadenas vacías como haría el operador `||`.
Pendiente: Aplicar estos operadores al formatear respuestas parciales de misiones provenientes de la API v2.

## Módulo 3 · Funciones síncronas y asíncronas

Archivo y símbolo: `packages/dominio/cargar.ts` (`cargarJSON`)
Prueba o captura: Respuesta HTTP `200` devuelve el JSON tipado; respuesta `404` rechaza la promesa con error HTTP; `AbortSignal` cancela la petición en vuelo.
Qué aprendí: A encapsular `fetch` con `async/await` y genéricos `<T>`, verificando explícitamente `!response.ok` (ya que `fetch` no rechaza en errores HTTP 4xx/5xx) y propagando `AbortSignal` para cancelar descargas obsoletas.
Pendiente: Extraer su consumo desde `App.tsx` hacia el custom hook `useCatalogo` y extender el cliente para peticiones autenticadas con token Bearer.

## Módulo 4 · Hooks desde cero

Archivo y símbolo: `labs/vite/src/useCatalogo.ts` (`useCatalogo`), `packages/dominio/equipo.ts` (`equipoReducer`, `AccionEquipo`), `labs/vite/src/App.tsx` (`App`)
Prueba o captura: `npm run typecheck` aprobado; bloqueo de URL en DevTools muestra error y botón Reintentar recupera el catálogo sin recargar; solicitud abortada en Red muestra `(canceled)` al desmontar/reiniciar efecto; reclutar, quitar y limpiar equipo funcionan vía `useReducer`.
Qué aprendí: A encapsular efectos secundarios de red, validación Zod, reintentos y limpieza con `AbortController` dentro de un custom hook reutilizable, y a centralizar transiciones de estado complejas en un reducer puro tipado con uniones discriminadas.
Pendiente: Elevar el estado del equipo a un contexto global (`Context` + `useReducer`) en el Paso 10 para evitar prop drilling entre componentes.

## Módulo 5 · Gestión de estado global

Archivo y símbolo: `packages/dominio/equipoReducer.ts` (`equipoReducer`, `Accion`), `labs/vite/src/App.tsx` (`EquipoContext`, `VistaCatalogo`, `VistaFormacion`)
Prueba o captura: Pruebas de navegador aprobadas; `npm run typecheck` sin errores; reclutar desde `VistaCatalogo` actualiza `VistaFormacion` derivando integrantes con `heroes.filter(h => ids.includes(h.id))` sin duplicar el catálogo en el Context.
Qué aprendí: A combinar `useReducer` con React Context para compartir únicamente `ids` y `dispatch` entre las vistas de catálogo y formación sin duplicar datos remotos.
Pendiente: Reutilizar este patrón en `apps/web`.

## Módulo 5 · Formatos de intercambio

Archivo y símbolo: `packages/dominio/filtros.ts` (`serializarFiltros`), `labs/vite/src/App.tsx` (`VistaCatalogo`)
Prueba o captura: Pruebas de navegador aprobadas; `npm run typecheck` sin errores; al abrir `<a href={enlace}>Compartir filtros</a>` en otra pestaña con caracteres especiales (`ñ`, espacios, `&`) y rol seleccionado, la vista restaura los filtros desde `window.location.search`.
Qué aprendí: A serializar y deserializar parámetros en la query string mediante `URLSearchParams` garantizando codificación segura de caracteres especiales y URLs compartibles.
Pendiente: Continuar con los componentes de interfaz y flujo del taller.

## Módulo 4 · Componentes UI modernos

Archivo y símbolo: `labs/vite/src/EstadoCatalogo.tsx` (`EstadoCatalogo`), `labs/vite/src/App.tsx` (`VistaCatalogo`)
Prueba o captura: Pruebas automáticas superadas; `npm run typecheck` sin errores; verificados en navegador los estados `cargando` (`role="status"`), `error` (`role="alert"` y botón `Reintentar`), lista vacía («Sin héroes») y selección de héroe con ratón y teclado.
Qué aprendí: A encapsular estados de carga, error, vacío y selección en un componente UI reutilizable y accesible con atributos ARIA y botones nativos navegables por teclado.
Pendiente: Continuar con el módulo de Tooling y flujo de desarrollo (paso 13).

## Módulo 3 · Tooling y flujo de desarrollo

Archivo y símbolo: `package.json` (`scripts`), `eslint.config.js`, `.prettierrc`, `.prettierignore`, `tests/smoke.test.ts`
Prueba o captura: Ejecutados `lint`, `format:check`, `typecheck`, `test` (`vitest run`) y `build` con salida limpia.
Qué aprendí: A configurar gates locales de calidad (ESLint, Prettier, TypeScript y Vitest) encadenados en el build.
Pendiente: Implementar pruebas unitarias de dominio y UI (paso 14).

## Módulo 3 · Testing frontend

Archivo y símbolo: `tests/dominio.test.ts`, `tests/ui.test.tsx` (pruebas unitarias y de componentes con Vitest y Testing Library)
Prueba o captura: Ejecutado `npm test` (`vitest run`) validando lógica pura de dominio y renderizado/interacción de UI en verde.
Qué aprendí: A probar lógica de negocio aislada y verificar comportamiento real de componentes desde el DOM sin depender de detalles internos.
Pendiente: Ampliar cobertura con pruebas de integración y consumo de API en pasos posteriores.

## Módulo 4 · Meta-frameworks

Archivo y símbolo: `apps/web/components/EnlaceHeroe.tsx` (`rutaHeroe`, `EnlaceHeroe`), `apps/web/app/catalogo/page.tsx`, `apps/web/app/heroes/[id]/page.tsx`, `apps/web/app/loading.tsx`, `apps/web/app/error.tsx`, `apps/web/app/not-found.tsx`
Prueba o captura: Levantado `npm run dev` en `apps/web`; comprobada navegación `/catalogo` -> `/heroes/73`, recarga directa (`F5`) y renderizado de `not-found.tsx` al ingresar a `/heroes/0`.
Qué aprendí: A estructurar rutas dinámicas en Next.js App Router, validar parámetros asíncronos (`Promise`) con `notFound()` y manejar estados nativos de carga y error.
Pendiente: Conectar la carga real de héroes desde la API en los pasos 16 y 17.

## Módulo 4 · Arquitecturas de rendering

Archivo y símbolo: `apps/web/lib/catalogoServidor.ts` (`cargarCatalogoServidor`), `apps/web/app/catalogo/page.tsx` (`Catalogo`), `apps/web/components/FiltrosCatalogo.tsx` (`FiltrosCatalogo`)
Prueba o captura: Ejecutado `npm run build` y `npm start` en `apps/web`; comprobado en `/catalogo` que el HTML inicial incluye los héroes obtenidos en servidor con `cache: "no-store"` y que el componente cliente filtra la lista sin recargar.
Qué aprendí: A separar la obtención de datos en Server Components usando `fetch` sin caché (`no-store`) de la interactividad local en Client Components (`"use client"`).
Pendiente: Implementar el cliente tipado completo de la API y los detalles de héroe en el paso 17.

## Módulo 5 · Servicios web y REST API (Pasos 17 y 18)

Archivo y símbolo: `apps/web/lib/servicios.ts` (`obtenerHeroes`, `obtenerHeroe`, `crearEquipo`), `apps/web/lib/operaciones.ts` (`listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo`, `actualizarEquipo`, `eliminarEquipo`, `listarAsignaciones`, `obtenerAsignacion`, `crearAsignacion`, `reemplazarAsignacion`, `actualizarAsignacion`, `eliminarAsignacion`), `apps/web/app/heroes/[id]/page.tsx` (`ExpedienteHeroe`), `apps/web/app/equipos/page.tsx` (`MisEquipos`)
Prueba o captura: Ejecutado `npm run build` en `apps/web` sin errores; validados todos los casos de prueba automatizados para GET paginado, GET por ID (incluyendo 404 con `notFound()`), POST/PUT/PATCH con cabeceras `Authorization: Bearer` y `Content-Type: application/json`, y DELETE manejando `204 No Content` sin leer cuerpo JSON y `409 Conflict`.
Qué aprendí: A centralizar peticiones `fetch` tipadas con propagación consistente de `status` y `mensaje` de error, y a sincronizar el estado de la interfaz tras mutaciones CRUD.
Pendiente: Implementar autenticación real y manejo de token en memoria en `/ingresar` (paso 19).

## Módulo 5 · REST API

Archivo y símbolo: `apps/web/lib/operaciones.ts` (`listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo`, `actualizarEquipo`, `eliminarEquipo`, `listarAsignaciones`, `obtenerAsignacion`, `crearAsignacion`, `reemplazarAsignacion`, `actualizarAsignacion`, `eliminarAsignacion`) y `apps/web/app/equipos/page.tsx` (`MisEquipos`)
Prueba o captura: Ejecutado `npm run build` en `apps/web` sin errores; aprobados todos los casos del evaluador para los 12 métodos CRUD (`GET`, `POST`, `PUT`, `PATCH`, `DELETE` con `Authorization: Bearer`), manejo de `204 No Content` sin leer cuerpo JSON y captura de conflictos `409` al intentar borrar equipos con asignaciones activas.
Qué aprendí: A estructurar una capa de operaciones REST completa con propagación uniforme de `status` y `mensaje` de error, y a resincronizar el estado de la interfaz desde la API después de cada mutación.
Pendiente: Implementar autenticación real y gestión de sesión en memoria en `/ingresar` (paso 19).

## Módulo 5 · Autenticación y autorización

Archivo y símbolo: `apps/web/lib/autenticacion.ts` (`registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual`, `cerrarSesion`), `apps/web/app/ingresar/page.tsx` (`Ingresar`), `apps/web/components/Cabecera.tsx` (`Cabecera`) y `apps/web/app/equipos/page.tsx` (`MisEquipos`)
Prueba o captura: Ejecutado `npm run build && npm run dev` en `apps/web`; verificado registro e inicio de sesión en `/ingresar` almacenando `Sesion` únicamente en memoria (`SesionContext`), visualización del alias en `Cabecera`, cierre de sesión con `POST /auth/logout` (`204` sin leer JSON) con reintento ante fallo de red y limpieza automática de sesión ante respuestas `401`.
Qué aprendí: A mantener tokens Bearer exclusivamente en memoria de React sin persistencia insegura en `localStorage` o cookies, y a invalidar el estado de sesión ante `logout` (`204`) o errores de autorización (`401`).
Pendiente: Implementar validación accesible de formularios y estados de error por campo (paso 20).

## Módulo 5 · Formularios complejos (Paso 20)

Archivo y símbolo: `apps/web/lib/formulario.ts` (`equipoSchema`, `leerFormulario`), `apps/web/components/PanelEquipo.tsx` (`PanelEquipo`)
Prueba o captura: Ejecutado `npm run build` en `apps/web`; comprobado `equipoSchema` con recorte de `nombre` (3–60 caracteres), validación de `integrantes` (2 a 4 enteros positivos únicos) y `leerFormulario(FormData)`. Conectado a React Hook Form con `zodResolver(equipoSchema)` mostrando errores accesibles junto a cada campo y bloqueando el envío cuando `success` es falso.
Qué aprendí: A compartir un mismo esquema Zod entre extracción de `FormData` y validación declarativa en cliente con React Hook Form y `@hookform/resolvers/zod`.
Pendiente: Validación de respuestas externas con Zod y `interpretarEquipo` (paso 21).

## Módulo 5 · APIs type-safe(Paso 21)

Archivo y símbolo: `apps/web/lib/respuestaEquipo.ts` (`esEquipo`, `interpretarEquipo`, `Equipo`), `apps/web/components/PanelEquipo.tsx` (`PanelEquipo`)
Prueba o captura: Ejecutado `npm run build` en `apps/web` pasando el chequeo estricto de TypeScript; validado `esEquipo` con narrowing en runtime (enteros positivos, números finitos no negativos y arrays de strings) e integrado `interpretarEquipo` sobre la respuesta de `crearEquipo` diferenciando errores de formato de rechazos HTTP o de red.
Qué aprendí: A validar fronteras de datos externos en tiempo de ejecución mediante type guards de TypeScript sin recurrir a aserciones inseguras (`as`).
Pendiente: Integración con GraphQL para consultar misiones y asignar equipos (paso 22).

## Módulo 5 · GraphQL (Paso 22)

Archivo y símbolo: `apps/web/lib/consultas.ts` (`consultarMision`, `asignarEquipo`), `apps/web/components/PanelEquipo.tsx` (`PanelEquipo`)
Prueba o captura: Ejecutado `npm run build` en `apps/web` sin errores; probado `consultarMision` con variable `$id: Int!` y mutación `asignarEquipo` con `$input: AsignarInput!` y cabecera `Authorization: Bearer`, manejando arreglos `errors` incluso en respuestas HTTP 200 y permitiendo reintentos en la interfaz.
Qué aprendí: A ejecutar consultas y mutaciones GraphQL sobre `POST /graphql` con variables tipadas e inspeccionar `errors` explícitamente antes de consumir `data`.
Pendiente: Laboratorio de signals reactivos (paso 23).

## Módulo 4 · Reactividad y signals

Archivo y símbolo: `labs/signals/src/presupuesto.ts` (`crearPresupuesto`, `costes`, `disponible`, `añadir`, `retirar`) y `labs/signals/src/App.tsx` (`App`).
Prueba o captura: Ejecución local en `labs/signals` (`npm run dev`): con límite inicial `100`, al reclutar unidades de coste `25` y `30` el saldo derivado `disponible.value` pasa a `45` (`costes.value = [25, 30]`), y al retirar la primera posición (`indice = 0`) se actualiza a `70` (`costes.value = [30]`) sin usar `useEffect`.
Qué aprendí: A encapsular estado reactivo granular mediante `signal` y valores derivados perezosos con `computed` de `@preact/signals-core` en instancias independientes sin mutar arreglos, conectándolos a React con `useSignals()` para actualizar directamente los nodos suscritos sin efectos de sincronización ni re-renderizados innecesarios como ocurre en React Context (`SesionContext`).
Pendiente: Ninguno.

## Módulo 6 · WebAssembly

Archivo y símbolo: `wasm/potencia.wat` (`media`), `labs/vite/public/potencia.wasm`, `labs/vite/src/potenciaWasm.ts` (`cargarCalculadorMedia`, `calcularPotenciaEquipo`) y `labs/vite/src/App.tsx` (`VistaFormacion`, `App`).
Prueba o captura: Compilación exitosa con `npx wat2wasm wasm/potencia.wat -o labs/vite/public/potencia.wasm` (57 bytes) y `npm run build` sin errores de tipos; ejecución en `labs/vite` (`npm run dev`): carga en streaming verificada (`Motor potencia: wasm`), suma de medias `f64` sin truncamiento previo y redondeo final con `Math.round`; al simular ruta inválida (`/potencia-inexistente.wasm`), conmuta sin errores a `js-fallback`.
Qué aprendí: A escribir funciones numéricas en formato textual WebAssembly (WAT) operando en coma flotante de doble precisión (`f64.add`, `f64.div`), compilarlas a binario `.wasm` con `wabt` (`wat2wasm`), instanciarlas en streaming mediante `WebAssembly.instantiateStreaming` y diseñar degradación elegante con fallback en JavaScript ante fallos de red o soporte.
Pendiente: Ninguno.

## Módulo 6 · Performance web

Archivo y símbolo: `apps/web/lib/cacheCatalogo.ts` (`crearCacheCatalogo`) y `apps/web/components/FiltrosCatalogo.tsx` (`FiltrosCatalogo`, `obtenerCachePagina`, `manejarActualizar`, `probarDeduplicacionSimultanea`).
Prueba o captura: Build de producción (`npm run build && npm start`) en `http://localhost:3000/catalogo`. En Network: 2 llamadas simultáneas a `obtener()` generan 1 única petición HTTP; lecturas subsecuentes de páginas ya visitadas resuelven desde memoria en < 1 ms (0 peticiones extra); pulsar «Actualizar» ejecuta `invalidar()` y dispara recarga limpia. Medición Lighthouse (3 corridas en mismas condiciones, móvil): Rendimiento 94, LCP 2,0 s, TBT 20 ms, CLS 0,143, FCP 0,8 s.
Qué aprendí: A deduplicar promesas en vuelo y cachear lecturas públicas exitosas en memoria sin almacenar rechazos ni permitir que una petición invalidada en vuelo sobrescriba la caché nueva mediante control por generación, evitando además cachear rutas autenticadas.
Pendiente: Ninguno.

## Módulo 6 · Desarrollo asistido por IA

Archivo y símbolo: `packages/dominio/normalizarIds.ts` (`normalizarIds`), `tests/normalizarIds.test.ts`, `apps/web/components/PanelEquipo.tsx` (`importarSeleccionJson`) y `docs/ia.md`.
Prueba o captura: Ejecución de `npx vitest run` y `npm run typecheck` desde la raíz sin errores: `normalizarIds([2, "2", 0, -3, 1.5, true, 2, 9])` devuelve `[2, 9]`, descarta valores no-array con `[]` y preserva inmutabilidad; en `PanelEquipo.tsx` se aplica únicamente al importar una selección JSON externa sin enmascarar errores de validación de Zod.
Qué aprendí: A auditar código generado por IA identificando fallos de coerción implícita (`Number`), filtrado débil (`Boolean`), mutabilidad y casos límite, separando además la sanitización de datos importados de la validación explícita de formularios.
Pendiente: Ninguno.

## Módulo 6 · CI/CD y DevOps

Archivo y símbolo: `.github/workflows/ci.yml` (`Calidad`, job `verificar`).
Prueba o captura: Workflow activo en GitHub Actions sobre `push` y `pull_request` ejecutando en orden `npm ci`, `npm run lint`, `npm run typecheck`, `npm test -- --run`, `npm run build` y builds independientes de `apps/web` y `labs/signals`. Ejecución roja (fallo de lint deteniendo el pipeline antes del build): `https://github.com/juan-josegs/nexo/actions/runs/48224177534/job/148031616037`. Ejecución verde tras resolver el lint y configurar subproyectos: `https://github.com/juan-josegs/nexo/actions/runs/48228749494/job/148046944050`. Despliegue y protección de rama condicionados al status check `verificar`.
Qué aprendí: A automatizar puertas de calidad en CI usando GitHub Actions sin `continue-on-error` para bloquear compilaciones o despliegues cuando fallan el linter, el chequeo de tipos de TypeScript o las pruebas unitarias de Vitest.
Pendiente: Ninguno.

## Módulo 6 · Despliegue en producción

Archivo y símbolo: `scripts/comprobarPublicacion.ts` (`comprobarPublicacion`), `tests/comprobarPublicacion.test.ts` y `docs/despliegue.md`.
Prueba o captura: Publicación de `apps/web` en Vercel (`https://nexo-virid-two.vercel.app`) conectada a `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` mediante `NEXT_PUBLIC_NEXO_API`. Ejecución verificada desde Node obteniendo `{"lista":true,"frontend":200,"api":200}`, prueba de humo en sesión limpia sobre rutas directas y CRUD, y ensayo de rollback documentado en `docs/despliegue.md`.
Qué aprendí: A comprobar disponibilidad cruzada entre frontend y API desde Node sin restricciones de CORS, normalizando barras finales, tolerando fallos parciales de red y ejecutando pruebas de humo y rollback seguro en producción.
Pendiente: Ninguno.

## Módulo 6 · Profesionalización frontend

Archivo y símbolo: `apps/web/app/formacion/[id]/page.tsx` (`Formacion`), `apps/web/components/PanelEquipo.tsx` (`PanelEquipo`) y `docs/evidencias.md`.
Prueba o captura: Integración en `apps/web` de los contratos reales del dominio (`resumirEquipo`) y consultas/mutaciones GraphQL (`consultarMision`, `asignarEquipo`), verificación de tipado estricto (`npm run typecheck`), linter (`npm run lint`), suite unitaria (`npm test -- --run`) y compilación de producción (`npm run build`) en verde junto con la consolidación de evidencias técnicas del Módulo 6.
Qué aprendí: A integrar funciones puras de dominio y operaciones GraphQL dentro de componentes cliente y servidor de Next.js manteniendo contratos de tipos estrictos, manejo explícito de errores y trazabilidad completa del ciclo de desarrollo, CI/CD y despliegue.
Pendiente: Ninguno.

## Módulo 7 · Componentes UI modernos

Archivo y símbolo: `packages/estilos/primitivos.css` (`:root`) y `packages/estilos/semanticos.css` (`:root`, `.tema-formacion`).
Prueba o captura: Tokens semánticos enlazados con `var(--nexo-*)` sin valores literales y sobrescritura en `.tema-formacion` verificada en la plataforma.
Qué aprendí: Separar los tokens primitivos (valores en bruto) de los semánticos (roles como `--color-acento` o `--color-foco`) desacopla los componentes de la paleta; gracias a la cascada de CSS, `.tema-formacion` redefine únicamente los tokens de acento a dorado sin duplicar selectores ni reglas en los componentes.
Pendiente: Ninguno.

## Paso 32 · Escalas tipográficas, espaciado y movimiento

Archivo y símbolo: `packages/estilos/escalas.css` (`:root`).
Prueba o captura: Escalas definidas con `rem`, `px`, `clamp()` y tiempos en `ms` aprobadas en la plataforma.
Qué aprendí: Usar `rem` y `clamp()` permite que la tipografía y el espaciado escalen proporcionalmente cuando el usuario cambia el tamaño de fuente base del navegador, mientras que `px` mantiene consistentes los radios y bordes.
Pendiente: Ninguno.

## Paso 33 · Estilos base globales

Archivo y símbolo: `packages/estilos/base.css` (`body`, `h1–h3`, `:focus-visible`, `.kicker`, `.boton-primario`, `.superficie`, `@media (prefers-reduced-motion: reduce)`), `labs/vite/src/main.tsx`, `labs/vite/src/App.tsx` y `labs/vite/src/TarjetaHeroe.tsx`.
Prueba o captura: Hoja base sin valores literales aprobada en la plataforma; clases aplicadas en el laboratorio Vite y verificadas con `npm run dev` y emulación de movimiento reducido.
Qué aprendí: Centralizar el reset, el foco visible y las utilidades base consumiendo únicamente tokens semánticos evita duplicar reglas por componente y garantiza accesibilidad de teclado y respeto a `prefers-reduced-motion`.
Pendiente: Ninguno.

## Paso 34 · Contraste comprobable de la paleta

Archivo y símbolo: `packages/estilos/contraste.ts` (`luminancia`, `contraste`, `cumpleAA`) y `tests/contraste.test.ts`.
Prueba o captura: Funciones aprobadas en la plataforma y suite ejecutada en verde con `npx vitest run tests/contraste.test.ts`.
Qué aprendí: La fórmula de luminancia relativa de WCAG 2.2 exige linealizar cada canal sRGB antes de ponderarlo; además, como `--color-borde` (`#304243` sobre `#0c181a`) tiene un contraste de `1.71:1` (solo decorativo), los campos interactivos requieren `--color-borde-fuerte` para alcanzar el mínimo de `3:1` de contraste no textual.
Pendiente: Ninguno.

## Paso 35 · Tokens en la app Next.js

Archivo y símbolo: `apps/web/app/globals.css` (`@import` de los cuatro archivos de `packages/estilos` y variables de `next/font`).
Prueba o captura: Archivo validado en plataforma y compilado sin errores con `npm run build` en `apps/web`, verificando coincidencia visual con la referencia.
Qué aprendí: Importar la cascada de tokens en el orden `primitivos → escalas → semanticos → base` y enlazar las fuentes optimizadas de `next/font` garantiza un único sistema de diseño sin FOUT ni colores redefinidos.
Pendiente: Ninguno.

## Paso 36 · Componentes que solo usan tokens

Archivo y símbolo: `apps/web/components/TarjetaHeroe.module.css` (`.tarjeta`, `.seleccionada`, `.cuerpo`, `.rol`, `.nombre`) y `apps/web/components/TarjetaHeroe.tsx`.
Prueba o captura: Módulo aprobado en plataforma, ejecución limpia de `grep -rnE "#[0-9a-fA-F]{3,8}" components --include=*.module.css` sin colores escritos a mano, e imagen de portada integrada con `next/image` en `apps/web/app/page.tsx` verificada en `npm run dev`.
Qué aprendí: Aislar estilos en CSS Modules consumiendo únicamente tokens de color, espaciado y movimiento evita fugas de estilos y hace que las tarjetas cambien automáticamente a acento dorado en la vista de formación.
Pendiente: Ninguno.
