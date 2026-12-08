"use client";

import { useState } from "react";
import { EnlaceHeroe } from "./EnlaceHeroe";

type Heroe = {
  id: number;
  nombre: string;
  rol?: string;
};

export function FiltrosCatalogo({ heroes = [] }: { heroes?: Heroe[] }) {
  const [busqueda, setBusqueda] = useState("");

  const filtrados = heroes.filter((h) =>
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
      <p>{filtrados.length} héroes mostrados</p>
      <ul>
        {filtrados.map((heroe) => (
          <li key={heroe.id}>
            <EnlaceHeroe heroe={heroe} />
          </li>
        ))}
      </ul>
    </section>
  );
}
