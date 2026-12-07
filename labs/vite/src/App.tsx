import { useReducer, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { equipoReducer } from "../../../packages/dominio/equipo";
import { useCatalogo } from "./useCatalogo";

export function App() {
  const [equipo, dispatch] = useReducer(equipoReducer, []);
  const [busqueda, setBusqueda] = useState("");

  const url = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";
  const { carga, reintentar } = useCatalogo(url);

  const reclutarHeroe = (heroe: Heroe) => {
    dispatch({ tipo: "reclutar", heroe });
  };

  const visibles = carga.estado === "listo" ? filtrarHeroes(carga.datos, busqueda) : [];
  const resumen = resumirEquipo(equipo);
  const mision = etiquetaMision();

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>
      {carga.estado === "cargando" ? (
        <p role="status">Buscando héroes…</p>
      ) : carga.estado === "error" ? (
        <div role="alert">
          <p>{carga.mensaje}</p>
          <button onClick={reintentar}>Reintentar</button>
        </div>
      ) : (
        <>
          <h2>{visibles.length} héroes disponibles</h2>
          <input
            type="search"
            placeholder="Buscar héroe por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {equipo.length > 0 && (
            <section>
              <p>
                Equipo ({equipo.length}): coste total {resumen.coste} · potencia {resumen.potencia} · roles:{" "}
                {resumen.roles.join(", ")}
              </p>
              <ul>
                {equipo.map((h) => (
                  <li key={h.id}>
                    {h.nombre} <button onClick={() => dispatch({ tipo: "quitar", id: h.id })}>Quitar</button>
                  </li>
                ))}
              </ul>
              <button onClick={() => dispatch({ tipo: "limpiar" })}>Limpiar equipo</button>
            </section>
          )}
          <p>
            Misión: {mision.nombre} · Presupuesto: {mision.presupuesto} créditos
          </p>
          <div className="catalogo">
            {visibles.map((heroe) => (
              <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={reclutarHeroe} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
