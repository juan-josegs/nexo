"use client";

import { useState } from "react";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { obtenerHeroes } from "../lib/servicios";

type Heroe = {
  id: number;
  nombre: string;
  rol?: string;
};

type PaginaHeroes = {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: Heroe[];
};

export function FiltrosCatalogo({ heroes = [] }: { heroes?: Heroe[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [listaHeroes, setListaHeroes] = useState<Heroe[]>(heroes);
  const [pagina, setPagina] = useState(1);
  const [tieneSiguiente, setTieneSiguiente] = useState(true);
  const [tieneAnterior, setTieneAnterior] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cargarPagina(nuevaPagina: number) {
    if (nuevaPagina < 1) return;
    setCargando(true);
    setError(null);

    try {
      const datos = (await obtenerHeroes(nuevaPagina)) as PaginaHeroes;
      const resultados = Array.isArray(datos.results) ? datos.results : [];
      setListaHeroes(resultados);
      setPagina(nuevaPagina);
      setTieneSiguiente(Boolean(datos.next));
      setTieneAnterior(Boolean(datos.previous) || nuevaPagina > 1);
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
      <label htmlFor="filtro-nombre">Buscar héroe: </label>
      <input
        id="filtro-nombre"
        type="search"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Nombre del héroe..."
      />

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
          <ul>
            {filtrados.map((heroe) => (
              <li key={heroe.id}>
                <EnlaceHeroe heroe={heroe} />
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
