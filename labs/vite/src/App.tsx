import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type Dispatch,
} from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import {
  equipoReducer,
  type Accion,
} from "../../../packages/dominio/equipoReducer";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { useCatalogo } from "./useCatalogo";
import { EstadoCatalogo } from "./EstadoCatalogo";
import {
  cargarCalculadorMedia,
  calcularPotenciaEquipo,
  type ModuloPotencia,
} from "./potenciaWasm";

interface EquipoContextValor {
  ids: number[];
  dispatch: Dispatch<Accion>;
}

const EquipoContext = createContext<EquipoContextValor | null>(null);

function useEquipo() {
  const ctx = useContext(EquipoContext);
  if (!ctx)
    throw new Error("useEquipo debe usarse dentro de EquipoContext.Provider");
  return ctx;
}

function VistaCatalogo({
  estado,
  heroes,
  error,
  onReintentar,
}: {
  estado: "cargando" | "error" | "listo";
  heroes: Heroe[];
  error?: string;
  onReintentar: () => void;
}) {
  const { dispatch } = useEquipo();

  const [busqueda, setBusqueda] = useState(
    () => new URLSearchParams(window.location.search).get("nombre") ?? "",
  );
  const [rol, setRol] = useState(
    () => new URLSearchParams(window.location.search).get("rol") ?? "",
  );

  const porNombre = filtrarHeroes(heroes, busqueda);
  const visibles = rol
    ? porNombre.filter((h) => h.rol.toLowerCase() === rol.toLowerCase())
    : porNombre;

  const rolesDisponibles = Array.from(new Set(heroes.map((h) => h.rol)));

  const consulta = serializarFiltros(busqueda, rol);
  const enlace = `${window.location.pathname}?${consulta}`;

  return (
    <section>
      <h2>{visibles.length} héroes disponibles</h2>
      <div>
        <input
          type="search"
          placeholder="Buscar héroe por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <select
          aria-label="Filtrar por rol"
          value={rol}
          onChange={(e) => setRol(e.target.value)}
        >
          <option value="">Todos los roles</option>
          {rolesDisponibles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <a href={enlace}>Compartir filtros</a>
      </div>

      <EstadoCatalogo
        estado={estado}
        heroes={visibles}
        error={error}
        onReintentar={onReintentar}
        onSeleccionar={(id) => dispatch({ tipo: "añadir", id })}
      />

      {estado === "listo" && visibles.length > 0 && (
        <div className="catalogo">
          {visibles.map((heroe) => (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              onReclutar={(h) => dispatch({ tipo: "añadir", id: h.id })}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function VistaFormacion({
  heroes,
  calculador,
  simularFalloWasm,
  onAlternarFalloWasm,
}: {
  heroes: Heroe[];
  calculador: ModuloPotencia;
  simularFalloWasm: boolean;
  onAlternarFalloWasm: () => void;
}) {
  const { ids, dispatch } = useEquipo();
  const integrantes = heroes.filter((h) => ids.includes(h.id));
  const resumen = resumirEquipo(integrantes);
  const mision = etiquetaMision();
  const potenciaCalculada = calcularPotenciaEquipo(
    integrantes,
    calculador.media,
  );

  return (
    <section className="superficie tema-formacion">
      <p className="kicker">CUARTEL DE OPERACIONES</p>
      <h2>Formación ({integrantes.length} / 4)</h2>
      <p>
        Misión: {mision.nombre} · Presupuesto: {mision.presupuesto} créditos ·
        Motor potencia: <strong>{calculador.origen}</strong>{" "}
        <button
          type="button"
          className="boton-primario"
          onClick={onAlternarFalloWasm}
        >
          {simularFalloWasm ? "Restaurar /potencia.wasm" : "Probar fallo WASM"}
        </button>
      </p>
      {integrantes.length === 0 ? (
        <p>Aún no hay héroes reclutados.</p>
      ) : (
        <>
          <p>
            Coste total: {resumen.coste} · Potencia: {potenciaCalculada} ·
            Roles: {resumen.roles.join(", ")}
          </p>
          <ul>
            {integrantes.map((h) => (
              <li key={h.id}>
                {h.nombre}{" "}
                <button
                  type="button"
                  className="boton-primario"
                  onClick={() => dispatch({ tipo: "retirar", id: h.id })}
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="boton-primario"
            onClick={() => dispatch({ tipo: "vaciar" })}
          >
            Vaciar formación
          </button>
        </>
      )}
    </section>
  );
}

export function App() {
  const [ids, dispatch] = useReducer(equipoReducer, []);
  const [simularFalloWasm, setSimularFalloWasm] = useState(false);
  const [calculador, setCalculador] = useState<ModuloPotencia>({
    media: (f, i, v) => (f + i + v) / 3,
    origen: "js-fallback",
  });

  useEffect(() => {
    let activo = true;
    const ruta = simularFalloWasm
      ? "/potencia-inexistente.wasm"
      : "/potencia.wasm";

    cargarCalculadorMedia(ruta).then((resultado) => {
      if (activo) {
        setCalculador(resultado);
      }
    });

    return () => {
      activo = false;
    };
  }, [simularFalloWasm]);

  const url =
    (import.meta.env.VITE_API_URL ||
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";
  const { carga, reintentar } = useCatalogo(url);

  const heroes = carga.estado === "listo" ? carga.datos : [];
  const error = carga.estado === "error" ? carga.mensaje : undefined;

  return (
    <EquipoContext.Provider value={{ ids, dispatch }}>
      <main>
        <header>
          <p className="kicker">RETO 04 / MI LABORATORIO</p>
          <h1>NEXO</h1>
          <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
        </header>
        {carga.estado === "listo" && (
          <VistaFormacion
            heroes={heroes}
            calculador={calculador}
            simularFalloWasm={simularFalloWasm}
            onAlternarFalloWasm={() => setSimularFalloWasm((prev) => !prev)}
          />
        )}
        <VistaCatalogo
          estado={carga.estado}
          heroes={heroes}
          error={error}
          onReintentar={reintentar}
        />
      </main>
    </EquipoContext.Provider>
  );
}
