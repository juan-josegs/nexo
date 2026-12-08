import { createContext, useContext, useReducer, useState, type Dispatch } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { equipoReducer, type Accion } from "../../../packages/dominio/equipoReducer";
import { useCatalogo } from "./useCatalogo";

interface EquipoContextValor {
  ids: number[];
  dispatch: Dispatch<Accion>;
}

const EquipoContext = createContext<EquipoContextValor | null>(null);

function useEquipo() {
  const ctx = useContext(EquipoContext);
  if (!ctx) throw new Error("useEquipo debe usarse dentro de EquipoContext.Provider");
  return ctx;
}

function VistaCatalogo({ heroes }: { heroes: Heroe[] }) {
  const { dispatch } = useEquipo();
  const [busqueda, setBusqueda] = useState("");
  const visibles = filtrarHeroes(heroes, busqueda);

  return (
    <section>
      <h2>{visibles.length} héroes disponibles</h2>
      <input
        type="search"
        placeholder="Buscar héroe por nombre..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <div className="catalogo">
        {visibles.map((heroe) => (
          <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={(h) => dispatch({ tipo: "añadir", id: h.id })} />
        ))}
      </div>
    </section>
  );
}

function VistaFormacion({ heroes }: { heroes: Heroe[] }) {
  const { ids, dispatch } = useEquipo();
  const integrantes = heroes.filter((h) => ids.includes(h.id));
  const resumen = resumirEquipo(integrantes);
  const mision = etiquetaMision();

  return (
    <section>
      <h2>Formación ({integrantes.length} / 4)</h2>
      <p>
        Misión: {mision.nombre} · Presupuesto: {mision.presupuesto} créditos
      </p>
      {integrantes.length === 0 ? (
        <p>Aún no hay héroes reclutados.</p>
      ) : (
        <>
          <p>
            Coste total: {resumen.coste} · Potencia: {resumen.potencia} · Roles: {resumen.roles.join(", ")}
          </p>
          <ul>
            {integrantes.map((h) => (
              <li key={h.id}>
                {h.nombre} <button onClick={() => dispatch({ tipo: "retirar", id: h.id })}>Retirar</button>
              </li>
            ))}
          </ul>
          <button onClick={() => dispatch({ tipo: "vaciar" })}>Vaciar formación</button>
        </>
      )}
    </section>
  );
}

export function App() {
  const [ids, dispatch] = useReducer(equipoReducer, []);
  const url = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";
  const { carga, reintentar } = useCatalogo(url);

  return (
    <EquipoContext.Provider value={{ ids, dispatch }}>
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
            <VistaFormacion heroes={carga.datos} />
            <VistaCatalogo heroes={carga.datos} />
          </>
        )}
      </main>
    </EquipoContext.Provider>
  );
}
