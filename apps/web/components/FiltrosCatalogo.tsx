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
  poder?: string;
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

const ROLES_FILTRO = ["Todos", "Vanguardia", "Control", "Soporte"] as const;

export function FiltrosCatalogo({ heroes = [] }: { heroes?: HeroeLista[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [rolActivo, setRolActivo] = useState<string>("Todos");
  const [orden, setOrden] = useState<"az" | "coste-asc" | "coste-desc">("az");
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

  const filtrados = listaHeroes
    .filter((h) => {
      const termino = busqueda.trim().toLowerCase();
      const coincideTexto =
        h.nombre.toLowerCase().includes(termino) ||
        (h.poder?.toLowerCase().includes(termino) ?? false);
      const coincideRol = rolActivo === "Todos" || h.rol === rolActivo;
      return coincideTexto && coincideRol;
    })
    .sort((a, b) => {
      if (orden === "coste-asc") return (a.coste ?? 0) - (b.coste ?? 0);
      if (orden === "coste-desc") return (b.coste ?? 0) - (a.coste ?? 0);
      return a.nombre.localeCompare(b.nombre, "es");
    });

  return (
    <section>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <p className="kicker">02 / EL ESCUADRÓN</p>
          <h2 style={{ margin: "4px 0 0", fontSize: "28px" }}>
            Arsenal de héroes
          </h2>
        </div>
        <span style={{ fontSize: "13px", color: "#b9ccc4" }}>
          {filtrados.length} / {listaHeroes.length} agentes
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 210px",
          gap: "16px",
          marginBottom: "16px",
        }}
      >
        <div>
          <label
            htmlFor="filtro-nombre"
            style={{
              display: "block",
              fontSize: "12px",
              color: "#d6e1d8",
              marginBottom: "8px",
            }}
          >
            Buscar héroe:
          </label>
          <input
            id="filtro-nombre"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o poder..."
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "8px",
              border: "1px solid #304243",
              background: "#142426",
              color: "#eef1e8",
              fontSize: "14px",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="ordenar-heroes"
            style={{
              display: "block",
              fontSize: "12px",
              color: "#d6e1d8",
              marginBottom: "8px",
            }}
          >
            Ordenar por
          </label>
          <select
            id="ordenar-heroes"
            value={orden}
            onChange={(e) =>
              setOrden(e.target.value as "az" | "coste-asc" | "coste-desc")
            }
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "8px",
              border: "1px solid #304243",
              background: "#142426",
              color: "#eef1e8",
              fontSize: "14px",
            }}
          >
            <option value="az">Nombre A–Z</option>
            <option value="coste-asc">Menor coste</option>
            <option value="coste-desc">Mayor coste</option>
          </select>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {ROLES_FILTRO.map((rol) => {
            const activo = rolActivo === rol;
            return (
              <button
                key={rol}
                type="button"
                onClick={() => setRolActivo(rol)}
                style={{
                  padding: "8px 16px",
                  borderRadius: "999px",
                  border: activo
                    ? "1px solid var(--color-acento)"
                    : "1px solid #304243",
                  background: activo ? "var(--color-acento)" : "#142426",
                  color: activo ? "#142320" : "#c0d0c6",
                  fontSize: "13px",
                  fontWeight: activo ? 600 : 400,
                  cursor: "pointer",
                }}
              >
                {rol}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={manejarActualizar}
            disabled={cargando}
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid #304243",
              background: "#142426",
              color: "#c0d0c6",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Actualizar
          </button>
          <button
            type="button"
            onClick={probarDeduplicacionSimultanea}
            disabled={cargando}
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid #304243",
              background: "#142426",
              color: "#c0d0c6",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Probar 2 lecturas simultáneas
          </button>
        </div>
      </div>

      <p style={{ margin: "0 0 16px", color: "#a4b5b3" }}>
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
          <p
            style={{ fontSize: "13px", color: "#b9ccc4", marginBottom: "16px" }}
          >
            {filtrados.length} héroes mostrados (Página {pagina})
          </p>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: "20px",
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

      <nav
        aria-label="Paginación de héroes"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          marginTop: "28px",
        }}
      >
        <button
          type="button"
          onClick={() => cargarPagina(pagina - 1)}
          disabled={cargando || !tieneAnterior}
          style={{
            padding: "8px 16px",
            borderRadius: "8px",
            border: "1px solid #304243",
            background: "#142426",
            color: "#eef1e8",
            cursor: cargando || !tieneAnterior ? "not-allowed" : "pointer",
          }}
        >
          Anterior
        </button>
        <span style={{ fontSize: "13px", color: "#c0d0c6" }}>
          Página {pagina}
        </span>
        <button
          type="button"
          onClick={() => cargarPagina(pagina + 1)}
          disabled={cargando || !tieneSiguiente}
          style={{
            padding: "8px 16px",
            borderRadius: "8px",
            border: "1px solid #304243",
            background: "#142426",
            color: "#eef1e8",
            cursor: cargando || !tieneSiguiente ? "not-allowed" : "pointer",
          }}
        >
          Siguiente
        </button>
      </nav>
    </section>
  );
}
