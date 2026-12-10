"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/operaciones";
import { equipoSchema, type EntradaEquipo } from "../lib/formulario";
import { interpretarEquipo, type Equipo } from "../lib/respuestaEquipo";
import {
  asignarEquipo,
  consultarMision,
  type AsignacionCreada,
  type MisionDetalle,
} from "../lib/consultas";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";

type HeroeConArte = Heroe & {
  arte?: {
    columna?: number;
    fila?: number;
  };
};

type MisionApi = {
  id: number;
  nombre: string;
  descripcion?: string;
  riesgo?: string;
  presupuesto?: number;
  objetivo?: number;
  rolesRequeridos?: string[];
};

type Props = {
  misionId: number;
  heroes: HeroeConArte[];
  misionInicial?: MisionApi;
};

export function PanelEquipo({ misionId, heroes, misionInicial }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion } = useSesion();
  const [nuevoId, setNuevoId] = useState("");
  const [seleccionImportada, setSeleccionImportada] = useState("");
  const [errorImportacion, setErrorImportacion] = useState<string | null>(null);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [equipoCreado, setEquipoCreado] = useState<Equipo | null>(null);

  const [mision, setMision] = useState<MisionDetalle | null>(null);
  const [cargandoMision, setCargandoMision] = useState(true);
  const [errorMision, setErrorMision] = useState<string | null>(null);

  const [asignando, setAsignando] = useState(false);
  const [errorAsignacion, setErrorAsignacion] = useState<string | null>(null);
  const [asignacionCreada, setAsignacionCreada] =
    useState<AsignacionCreada | null>(null);

  const cargarMision = useCallback(async () => {
    setCargandoMision(true);
    setErrorMision(null);
    try {
      const datos = await consultarMision(misionId);
      setMision(datos);
    } catch (err) {
      setErrorMision(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la misión por GraphQL.",
      );
    } finally {
      setCargandoMision(false);
    }
  }, [misionId]);

  useEffect(() => {
    void cargarMision();
  }, [cargarMision]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EntradaEquipo>({
    resolver: zodResolver(equipoSchema),
    defaultValues: {
      nombre: "",
      integrantes: ids,
    },
    mode: "onSubmit",
  });

  const integrantesActuales = watch("integrantes") ?? [];
  const heroesSeleccionados = heroes.filter((h) =>
    integrantesActuales.includes(h.id),
  );
  const resumen = resumirEquipo(heroesSeleccionados);

  useEffect(() => {
    setValue("integrantes", ids, { shouldValidate: true });
  }, [ids, setValue]);

  function agregarIntegranteManual() {
    const idNum = Number(nuevoId);
    if (!Number.isInteger(idNum) || idNum <= 0) return;

    if (
      !integrantesActuales.includes(idNum) &&
      integrantesActuales.length < 4
    ) {
      despachar({ tipo: "añadir", id: idNum });
      setValue("integrantes", [...integrantesActuales, idNum], {
        shouldValidate: true,
      });
    }
    setNuevoId("");
  }

  function importarSeleccionJson() {
    setErrorImportacion(null);
    try {
      const crudo: unknown = JSON.parse(seleccionImportada);
      const idsSanitizados = normalizarIds(crudo);
      if (idsSanitizados.length === 0) {
        setErrorImportacion(
          "La selección importada no contiene IDs enteros positivos válidos.",
        );
        return;
      }
      despachar({ tipo: "vaciar" });
      for (const idHeroe of idsSanitizados) {
        despachar({ tipo: "añadir", id: idHeroe });
      }
      setValue("integrantes", idsSanitizados, { shouldValidate: true });
      setSeleccionImportada("");
    } catch {
      setErrorImportacion("Formato JSON inválido. Ejemplo esperado: [1, 2, 3]");
    }
  }

  function quitarIntegrante(idQuitar: number) {
    despachar({ tipo: "retirar", id: idQuitar });
    setValue(
      "integrantes",
      integrantesActuales.filter((id) => id !== idQuitar),
      { shouldValidate: true },
    );
  }

  async function onSubmit(data: EntradaEquipo) {
    if (!sesion?.token) {
      setErrorServidor("Debes iniciar sesión antes de guardar un equipo.");
      return;
    }

    setErrorServidor(null);
    setEquipoCreado(null);
    setAsignacionCreada(null);
    setErrorAsignacion(null);

    let respuestaCruda: unknown;
    try {
      respuestaCruda = await crearEquipo(sesion.token, data);
    } catch (err) {
      const apiErr = err as Error & { status?: number; mensaje?: string };
      if (typeof apiErr.status === "number") {
        setErrorServidor(
          `Error HTTP ${apiErr.status}: ${apiErr.mensaje ?? apiErr.message}`,
        );
      } else {
        setErrorServidor(
          `Error de red: ${apiErr instanceof Error ? apiErr.message : "No se pudo conectar con el servidor."}`,
        );
      }
      return;
    }

    const interpretacion = interpretarEquipo(respuestaCruda);
    if (!interpretacion.ok) {
      setErrorServidor(
        `Error de formato en la respuesta: ${interpretacion.error}`,
      );
      return;
    }

    setEquipoCreado(interpretacion.equipo);
  }

  async function manejarAsignacion() {
    if (!sesion?.token || !equipoCreado) return;

    setAsignando(true);
    setErrorAsignacion(null);
    try {
      const resultado = await asignarEquipo(sesion.token, {
        equipoId: equipoCreado.id,
        misionId,
      });
      setAsignacionCreada(resultado);
      await cargarMision();
    } catch (err) {
      setErrorAsignacion(
        err instanceof Error
          ? err.message
          : "No se pudo asignar el equipo por GraphQL.",
      );
    } finally {
      setAsignando(false);
    }
  }

  const presupuestoMax = misionInicial?.presupuesto ?? 100 + (misionId - 1) * 5;
  const potenciaMin = misionInicial?.objetivo ?? 180 + (misionId - 1) * 15;
  const rolesRequeridos = misionInicial?.rolesRequeridos ?? [];
  const excedido = resumen.coste > presupuestoMax;
  const cumpleRoles = rolesRequeridos.every((rol) =>
    resumen.roles.includes(rol),
  );

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        PLANIFICADOR DE MISIÓN · {integrantesActuales.length} de 4 héroes
      </p>

      <section aria-label="Detalle de misión GraphQL">
        {cargandoMision && <p role="status">Consultando misión en GraphQL…</p>}

        {errorMision && (
          <div role="alert">
            <p>Error GraphQL: {errorMision}</p>
            <button type="button" onClick={() => void cargarMision()}>
              Reintentar
            </button>
          </div>
        )}

        {mision && !cargandoMision && (
          <div style={{ marginBottom: "18px" }}>
            <h2 style={{ margin: "6px 0" }}>{mision.nombre}</h2>
            <p style={{ fontSize: "13px", color: "#b9ccc4", margin: 0 }}>
              Lugar: {mision.lugar.nombre}
            </p>
            {misionInicial?.descripcion && (
              <p
                style={{
                  fontSize: "13px",
                  color: "#d6e1d8",
                  margin: "8px 0 12px",
                }}
              >
                {misionInicial.descripcion}
              </p>
            )}
            <div
              style={{
                padding: "12px",
                borderRadius: "8px",
                background: "#1c302b",
                border: "1px solid #384c43",
                fontSize: "12px",
                color: "#d6e1d8",
                lineHeight: 1.6,
                marginTop: "10px",
              }}
            >
              <div>
                2–4 héroes · Máx. {presupuestoMax} cr. · Mín. {potenciaMin} pts
              </div>
              {rolesRequeridos.length > 0 && (
                <div>
                  <strong>Roles:</strong> {rolesRequeridos.join(" + ")}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <div className={`indicador ${excedido ? "excedido" : ""}`}>
        <div>
          <span>Presupuesto</span>
          <strong>
            {resumen.coste} <small>/ {presupuestoMax} cr.</small>
          </strong>
        </div>
        <progress max={presupuestoMax} value={resumen.coste} />
      </div>

      <div className="indicador">
        <div>
          <span>Potencia total</span>
          <strong>
            {resumen.potencia} <small>/ {potenciaMin} mín.</small>
          </strong>
        </div>
        <progress
          max={potenciaMin}
          value={Math.min(resumen.potencia, potenciaMin)}
        />
      </div>

      <div
        className="subtitulo-equipo"
        style={{
          display: "flex",
          alignItems: "center",
          marginBottom: "12px",
        }}
      >
        <span>Tu formación {integrantesActuales.length}/4</span>
        {integrantesActuales.length > 0 && (
          <button
            type="button"
            onClick={() => {
              despachar({ tipo: "vaciar" });
              setValue("integrantes", [], { shouldValidate: true });
            }}
          >
            Vaciar
          </button>
        )}
      </div>

      <div className="puestos">
        {[0, 1, 2, 3].map((slotIndex) => {
          const idHeroe = integrantesActuales[slotIndex];
          const heroe = heroes.find((h) => h.id === idHeroe);

          if (!idHeroe) {
            return (
              <div
                key={`slot-${slotIndex}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <span className="plaza-vacia">+</span>
                <span>Recluta un agente</span>
              </div>
            );
          }

          const col = heroe?.arte?.columna ?? (idHeroe - 1) % 6;
          const fila = heroe?.arte?.fila ?? Math.floor((idHeroe - 1) / 6);

          return (
            <div
              key={`${idHeroe}-${slotIndex}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <div
                  className="retrato mini"
                  style={{ "--col": col, "--fila": fila } as CSSProperties}
                />
                <div className="miembro">
                  <strong>{heroe ? heroe.nombre : `Héroe #${idHeroe}`}</strong>
                  <small>
                    {heroe
                      ? `${heroe.rol} · ${heroe.coste} cr.`
                      : `ID #${idHeroe}`}
                  </small>
                </div>
              </div>
              <button
                type="button"
                onClick={() => quitarIntegrante(idHeroe)}
                disabled={isSubmitting}
                aria-label={`Quitar ${heroe?.nombre ?? `Héroe #${idHeroe}`}`}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {integrantesActuales.map((idHeroe, indice) => (
          <input
            key={`hidden-${idHeroe}-${indice}`}
            type="hidden"
            value={idHeroe}
            {...register(`integrantes.${indice}`, {
              valueAsNumber: true,
            })}
          />
        ))}

        <div>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            type="text"
            placeholder="Escuadrón Alfa..."
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.nombre)}
            {...register("nombre")}
          />
          {errors.nombre && <p role="alert">{errors.nombre.message}</p>}
        </div>

        <div>
          <label htmlFor="importar-ids">Importar selección JSON</label>
          <div>
            <input
              id="importar-ids"
              type="text"
              value={seleccionImportada}
              onChange={(e) => setSeleccionImportada(e.target.value)}
              placeholder='Ej: [2, "2", 0, -3, 9]'
              disabled={isSubmitting}
            />
            <button
              type="button"
              onClick={importarSeleccionJson}
              disabled={isSubmitting || !seleccionImportada.trim()}
            >
              Importar IDs
            </button>
          </div>
          {errorImportacion && <p role="alert">{errorImportacion}</p>}
        </div>

        <div>
          <label htmlFor="nuevo-integrante">Integrantes (2 a 4 héroes)</label>
          <div>
            <input
              id="nuevo-integrante"
              type="number"
              min={1}
              value={nuevoId}
              onChange={(e) => setNuevoId(e.target.value)}
              placeholder="ID de héroe..."
              disabled={isSubmitting || integrantesActuales.length >= 4}
            />
            <button
              type="button"
              onClick={agregarIntegranteManual}
              disabled={isSubmitting || integrantesActuales.length >= 4}
            >
              Añadir ID
            </button>
          </div>

          {errors.integrantes && (
            <p role="alert">
              {errors.integrantes.message ?? errors.integrantes.root?.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          style={{ width: "100%", marginTop: "12px" }}
        >
          {isSubmitting ? "Guardando equipo..." : "Guardar equipo"}
        </button>

        {!sesion && (
          <p>
            <Link href="/ingresar">Inicia sesión</Link> para guardar en la API.
          </p>
        )}
      </form>

      {errorServidor && (
        <div role="alert">
          <p>{errorServidor}</p>
        </div>
      )}

      {equipoCreado && (
        <div role="status">
          <p>
            Equipo guardado: <strong>{equipoCreado.nombre}</strong> (ID #
            {equipoCreado.id}) · Coste {equipoCreado.coste} · Potencia{" "}
            {equipoCreado.potencia}
          </p>
          <button
            type="button"
            onClick={() => void manejarAsignacion()}
            disabled={asignando}
          >
            {asignando ? "Asignando…" : "Asignar a la misión"}
          </button>
        </div>
      )}

      {errorAsignacion && (
        <div role="alert">
          <p>Error GraphQL al asignar: {errorAsignacion}</p>
          <button
            type="button"
            onClick={() => void manejarAsignacion()}
            disabled={asignando}
          >
            Reintentar asignación
          </button>
        </div>
      )}

      {asignacionCreada && (
        <p role="status">
          Asignación #{asignacionCreada.id} confirmada: Equipo #
          {asignacionCreada.equipoId} → Misión #{asignacionCreada.misionId}.
        </p>
      )}

      <ul className="comprobaciones" aria-label="Presupuesto, potencia y roles">
        <li
          className={
            integrantesActuales.length >= 2 && integrantesActuales.length <= 4
              ? "cumplido"
              : "pendiente"
          }
        >
          Integrantes: {integrantesActuales.length} de 2–4
        </li>
        <li className={!excedido ? "cumplido" : "pendiente"}>
          Coste: <strong>{resumen.coste}</strong> / {presupuestoMax}
        </li>
        <li
          className={resumen.potencia >= potenciaMin ? "cumplido" : "pendiente"}
        >
          Potencia: <strong>{resumen.potencia}</strong> / {potenciaMin}
        </li>
        <li
          className={
            resumen.roles.length > 0 && cumpleRoles ? "cumplido" : "pendiente"
          }
        >
          Roles:{" "}
          {resumen.roles.length > 0 ? resumen.roles.join(", ") : "Ninguno"}
        </li>
      </ul>
    </aside>
  );
}
