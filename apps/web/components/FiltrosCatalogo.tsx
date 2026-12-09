"use client";

import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { obtenerHeroes } from "../lib/servicios";
import { crearCacheCatalogo } from "../lib/cacheCatalogo";

type HeroeLista = Partial<Heroe> & {
  id: number;
  nombre: string;
};

type PaginaHeroes = {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: HeroeLista[];
};

const cachesPorPagina = new Map<
  number,
  ReturnType<typeof crearCacheCatalogo<PaginaHeroes>>
>();

function obtenerCachePagina(pagina: number) {
  let cache = cachesPorPagina.get(pagina);
  if (!cache) {
    cache = crearCacheCatalogo<PaginaHeroes>(
      () => obtenerHeroes(pagina) as Promise<PaginaHeroes>,
    );
    cachesPorPagina.set(pagina, cache);
  }
  return cache;
}

function esHeroeCompleto(heroe: HeroeLista): heroe is Heroe {
  return (
    typeof heroe.rol === "string" &&
    typeof heroe.coste === "number" &&
    typeof heroe.fuerza === "number" &&
    typeof heroe.inteligencia === "number" &&
    typeof heroe.velocidad === "number"
  );
}

export function FiltrosCatalogo({ heroes = [] }: { heroes?: HeroeLista[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [listaHeroes, setListaHeroes] = useState<HeroeLista[]>(heroes);
  const [pagina, setPagina] = useState(1);
  const [tieneSiguiente, setTieneSiguiente] = useState(true);
  const [tieneAnterior, setTieneAnterior] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estadoCache, setEstadoCache] = useState<string>(
    "Carga inicial desde servidor",
  );

  async function cargarPagina(nuevaPagina: number, origen = "obtener()") {
    if (nuevaPagina < 1) return;
    setCargando(true);
    setError(null);

    const inicio = performance.now();

    try {
      const cache = obtenerCachePagina(nuevaPagina);
      const datos = await cache.obtener();
      const duracionMs = Math.round(performance.now() - inicio);
      const resultados = Array.isArray(datos.results) ? datos.results : [];

      setListaHeroes(resultados);
      setPagina(nuevaPagina);
      setTieneSiguiente(Boolean(datos.next));
      setTieneAnterior(Boolean(datos.previous) || nuevaPagina > 1);
      setEstadoCache(
        `Página ${nuevaPagina} resuelta vía ${origen} en ${duracionMs} ms`,
      );
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : "Error al cargar el catálogo";
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  }

  async function manejarActualizar() {
    for (const cache of cachesPorPagina.values()) {
      cache.invalidar();
    }
    await cargarPagina(pagina, "invalidar() + obtener()");
  }

  async function probarDeduplicacionSimultanea() {
    const cache = obtenerCachePagina(pagina);
    cache.invalidar();
    setCargando(true);
    setError(null);
    const inicio = performance.now();

    try {
      const [primera, segunda] = await Promise.all([
        cache.obtener(),
        cache.obtener(),
      ]);
      const duracionMs = Math.round(performance.now() - inicio);
      const resultados = Array.isArray(primera.results) ? primera.results : [];

      setListaHeroes(resultados);
      setTieneSiguiente(Boolean(primera.next));
      setTieneAnterior(Boolean(primera.previous) || pagina > 1);
      setEstadoCache(
        `2 llamadas simultáneas deduplicadas (misma referencia: ${
          primera === segunda ? "sí" : "no"
        }) en ${duracionMs} ms`,
      );
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : "Error al cargar el catálogo";
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  }

  const filtrados = listaHeroes.filter((h) =>
    h.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()),
  );

  return (
    <section>
      <div>
        <label htmlFor="filtro-nombre">Buscar héroe: </label>
        <input
          id="filtro-nombre"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Nombre del héroe..."
        />
        <button type="button" onClick={manejarActualizar} disabled={cargando}>
          Actualizar
        </button>
        <button
          type="button"
          onClick={probarDeduplicacionSimultanea}
          disabled={cargando}
        >
          Probar 2 lecturas simultáneas
        </button>
      </div>

      <p>
        <small>Estado caché: {estadoCache}</small>
      </p>

      {cargando && (
        <p role="status">Cargando héroes de la página {pagina}...</p>
      )}

      {error && (
        <div role="alert">
          <p>No se pudo cargar la página: {error}</p>
          <button type="button" onClick={() => cargarPagina(pagina)}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && (
        <>
          <p>
            {filtrados.length} héroes mostrados (Página {pagina})
          </p>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "var(--espacio-4)",
            }}
          >
            {filtrados.map((heroe) => (
              <li key={heroe.id}>
                {esHeroeCompleto(heroe) ? (
                  <TarjetaHeroe heroe={heroe} />
                ) : (
                  <EnlaceHeroe heroe={heroe} />
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <nav aria-label="Paginación de héroes">
        <button
          type="button"
          onClick={() => cargarPagina(pagina - 1)}
          disabled={cargando || !tieneAnterior}
        >
          Anterior
        </button>
        <span> Página {pagina} </span>
        <button
          type="button"
          onClick={() => cargarPagina(pagina + 1)}
          disabled={cargando || !tieneSiguiente}
        >
          Siguiente
        </button>
      </nav>
    </section>
  );
}
