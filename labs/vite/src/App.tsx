import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { CatalogoRespuestaSchema, type EstadoCarga } from "../../../packages/dominio/estado";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { reclutar } from "../../../packages/dominio/reclutar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { cargarJSON } from "../../../packages/dominio/cargar";

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setCarga({ estado: "cargando" });

    const url = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";

    (async () => {
      try {
        const datos = await cargarJSON<unknown>(url, controller.signal);
        const resultado = CatalogoRespuestaSchema.safeParse(datos);
        if (!resultado.success) {
          throw new Error("Catálogo inválido: los datos no cumplen el esquema");
        }
        setCarga({ estado: "listo", datos: resultado.data.heroes });
      } catch (e) {
        if (!controller.signal.aborted) {
          setCarga({ estado: "error", mensaje: String(e) });
        }
      }
    })();

    return () => controller.abort();
  }, [intento]);

  const reclutarHeroe = (heroe: Heroe) => {
    setEquipo((actual) => reclutar(actual, heroe));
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
          <button onClick={() => setIntento((n) => n + 1)}>Reintentar</button>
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
            <p>
              Equipo ({equipo.length}): coste total {resumen.coste} · potencia {resumen.potencia} · roles:{" "}
              {resumen.roles.join(", ")}
            </p>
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
