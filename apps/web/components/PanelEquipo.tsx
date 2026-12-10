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
  const [idsGuardados, setIdsGuardados] = useState<number[]>([]);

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
    setIdsGuardados([...data.integrantes]);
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
  const riesgoTexto = misionInicial?.riesgo ?? "Moderado";

  const cumplePlazas =
    integrantesActuales.length >= 2 && integrantesActuales.length <= 4;
  const excedido = resumen.coste > presupuestoMax;
  const cumplePotencia = resumen.potencia >= potenciaMin;
  const rolesFaltantes = rolesRequeridos.filter(
    (rol) => !resumen.roles.includes(rol),
  );
  const cumpleRoles = rolesFaltantes.length === 0;

  const listaParaDesplegar =
    cumplePlazas && !excedido && cumplePotencia && cumpleRoles;

  const creditosRestantes = presupuestoMax - resumen.coste;
  const potenciaFaltante = Math.max(0, potenciaMin - resumen.potencia);

  const formacionCambioDespuesDeGuardar =
    equipoCreado !== null &&
    (idsGuardados.length !== integrantesActuales.length ||
      idsGuardados.some((id, idx) => id !== integrantesActuales[idx]));

  const motivosBloqueo: string[] = [];
  if (!cumplePlazas) {
    motivosBloqueo.push("Selecciona entre 2 y 4 héroes");
  }
  if (excedido) {
    motivosBloqueo.push(
      `Reduce ${Math.abs(creditosRestantes)} cr. para no superar el presupuesto`,
    );
  }
  if (!cumplePotencia) {
    motivosBloqueo.push(`Faltan ${potenciaFaltante} pts de potencia`);
  }
  if (!cumpleRoles) {
    motivosBloqueo.push(`Falta el rol: ${rolesFaltantes.join(", ")}`);
  }
  if (formacionCambioDespuesDeGuardar) {
    motivosBloqueo.push(
      "Cambiaste los héroes después de guardar; vuelve a pulsar «Guardar equipo»",
    );
  }

  const estiloInputOscuro: CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #354b41",
    background: "#0f1e1f",
    color: "#f0f4e9",
    fontSize: "13px",
    marginTop: "6px",
  };

  const estiloBotonSecundario: CSSProperties = {
    padding: "9px 14px",
    borderRadius: "8px",
    border: "1px solid #4d6658",
    background: "#1c302b",
    color: "#dfebd4",
    fontSize: "12px",
    cursor: "pointer",
    marginTop: "8px",
  };

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "8px",
        }}
      >
        <p className="kicker" style={{ margin: 0, lineHeight: 1.4 }}>
          PLANIFICADOR DE
          <br />
          MISIÓN
        </p>
        <span
          style={{
            padding: "5px 12px",
            borderRadius: "999px",
            fontSize: "11px",
            fontWeight: 500,
            background: listaParaDesplegar ? "#274534" : "#3a3827",
            color: listaParaDesplegar ? "#cee6a7" : "#e5d39b",
            border: `1px solid ${listaParaDesplegar ? "#4c785c" : "#5c5739"}`,
            whiteSpace: "nowrap",
          }}
        >
          {listaParaDesplegar ? "Lista para desplegar" : "En preparación"}
        </span>
      </div>

      <section aria-label="Detalle de misión GraphQL">
        {cargandoMision && <p role="status">Consultando misión en GraphQL…</p>}

        {errorMision && (
          <div role="alert">
            <p>Error GraphQL: {errorMision}</p>
            <button
              type="button"
              style={estiloBotonSecundario}
              onClick={() => void cargarMision()}
            >
              Reintentar
            </button>
          </div>
        )}

        {mision && !cargandoMision && (
          <div style={{ marginBottom: "18px" }}>
            <h2 style={{ margin: "6px 0 8px", fontSize: "26px" }}>
              {mision.nombre}
            </h2>
            <p
              style={{
                fontSize: "13px",
                color: "#b9ccc4",
                margin: "0 0 12px",
                lineHeight: 1.5,
              }}
            >
              {misionInicial?.descripcion ?? `Lugar: ${mision.lugar.nombre}`}
            </p>

            <Link
              href="/"
              style={{
                display: "inline-block",
                fontSize: "12px",
                color: "#d8c68e",
                textDecoration: "underline",
                marginBottom: "12px",
              }}
            >
              Ver requisitos de esta misión ↗
            </Link>

            <div
              style={{
                padding: "14px",
                borderRadius: "8px",
                background: "#1c302b",
                border: "1px solid #384c43",
                fontSize: "12px",
                color: "#d6e1d8",
                lineHeight: 1.7,
              }}
            >
              <div>
                <strong>2–4 héroes</strong> · Máx.{" "}
                <strong>{presupuestoMax} cr.</strong>
              </div>
              <div>
                · Mín. <strong>{potenciaMin} pts</strong>
              </div>
              {rolesRequeridos.length > 0 && (
                <div>
                  Roles: <strong>{rolesRequeridos.join(" + ")}</strong>
                </div>
              )}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                marginTop: "14px",
                paddingBottom: "16px",
                borderBottom: "1px solid #2d3e39",
              }}
            >
              <div>
                <span
                  style={{
                    display: "block",
                    fontSize: "11px",
                    color: "#9cb0a7",
                    marginBottom: "4px",
                  }}
                >
                  Riesgo
                </span>
                <strong style={{ fontSize: "14px", color: "#f0f4e9" }}>
                  {riesgoTexto}
                </strong>
              </div>
              <div>
                <span
                  style={{
                    display: "block",
                    fontSize: "11px",
                    color: "#9cb0a7",
                    marginBottom: "4px",
                  }}
                >
                  Objetivo
                </span>
                <strong style={{ fontSize: "14px", color: "#f0f4e9" }}>
                  {potenciaMin} pts
                </strong>
              </div>
            </div>
          </div>
        )}
      </section>

      <div
        className="subtitulo-equipo"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "12px",
        }}
      >
        <span>
          Tu formación{" "}
          <strong style={{ color: "#cee6a7" }}>
            {integrantesActuales.length}/4
          </strong>
        </span>
        {integrantesActuales.length > 0 && (
          <button
            type="button"
            onClick={() => {
              despachar({ tipo: "vaciar" });
              setValue("integrantes", [], { shouldValidate: true });
            }}
            style={{
              background: "none",
              border: 0,
              color: "#b9ccc4",
              textDecoration: "underline",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Vaciar
          </button>
        )}
      </div>

      <div className="puestos" style={{ marginBottom: "18px" }}>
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
                  gap: "12px",
                  padding: "10px 0",
                  borderBottom: "1px solid #263733",
                  color: "#8fa39a",
                  fontSize: "13px",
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
                padding: "10px 0",
                borderBottom: "1px solid #263733",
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
                style={{
                  background: "none",
                  border: 0,
                  color: "#b9ccc4",
                  fontSize: "16px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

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
          <span>Potencia del equipo</span>
          <strong>
            {resumen.potencia} <small>/ {potenciaMin}</small>
          </strong>
        </div>
        <progress
          max={potenciaMin}
          value={Math.min(resumen.potencia, potenciaMin)}
        />
      </div>

      <ul
        className="comprobaciones"
        aria-label="Presupuesto, potencia y roles"
        style={{
          listStyle: "none",
          padding: "14px 0",
          margin: "14px 0",
          borderBlock: "1px solid #2d3e39",
          fontSize: "12px",
          lineHeight: 1.9,
        }}
      >
        <li className={cumplePlazas ? "cumplido" : "pendiente"}>
          {cumplePlazas ? "✓" : "◦"} {integrantesActuales.length} de 4 plazas ·
          mínimo 2
        </li>
        <li className={!excedido ? "cumplido" : "pendiente"}>
          {!excedido ? "✓" : "◦"}{" "}
          {!excedido
            ? `${creditosRestantes} créditos disponibles`
            : `Excedido por ${Math.abs(creditosRestantes)} créditos`}
        </li>
        <li className={cumplePotencia ? "cumplido" : "pendiente"}>
          {cumplePotencia ? "✓" : "◦"}{" "}
          {cumplePotencia
            ? `Potencia cumplida (${resumen.potencia} pts)`
            : `Faltan ${potenciaFaltante} puntos de potencia`}
        </li>
        {rolesRequeridos.map((rol) => {
          const tieneRol = resumen.roles.includes(rol);
          return (
            <li key={rol} className={tieneRol ? "cumplido" : "pendiente"}>
              {tieneRol ? "✓" : "◦"} {rol}
            </li>
          );
        })}
      </ul>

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

        <p
          className="kicker"
          style={{ marginTop: "16px", marginBottom: "6px" }}
        >
          PREPARANDO EL DESPLIEGUE
        </p>
        <p
          style={{
            fontSize: "12px",
            color: "#b9ccc4",
            margin: "0 0 12px",
            lineHeight: 1.5,
          }}
        >
          Asigna un nombre al escuadrón y registra la formación en la central.
        </p>

        <div style={{ marginBottom: "12px" }}>
          <label
            htmlFor="nombre-equipo"
            style={{ fontSize: "12px", color: "#d6e1d8" }}
          >
            Nombre del equipo
          </label>
          <input
            id="nombre-equipo"
            type="text"
            placeholder="Escuadrón Alfa..."
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.nombre)}
            style={estiloInputOscuro}
            {...register("nombre")}
          />
          {errors.nombre && (
            <p
              role="alert"
              style={{ color: "#f29b9b", fontSize: "12px", marginTop: "6px" }}
            >
              {errors.nombre.message}
            </p>
          )}
        </div>

        <details
          style={{
            marginBottom: "14px",
            fontSize: "12px",
            color: "#9cb0a7",
          }}
        >
          <summary style={{ cursor: "pointer", padding: "4px 0" }}>
            Herramientas avanzadas (ID / JSON)
          </summary>

          <div style={{ marginTop: "10px" }}>
            <label htmlFor="importar-ids">Importar selección JSON</label>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                id="importar-ids"
                type="text"
                value={seleccionImportada}
                onChange={(e) => setSeleccionImportada(e.target.value)}
                placeholder='Ej: [2, "2", 0, -3, 9]'
                disabled={isSubmitting}
                style={estiloInputOscuro}
              />
              <button
                type="button"
                onClick={importarSeleccionJson}
                disabled={isSubmitting || !seleccionImportada.trim()}
                style={estiloBotonSecundario}
              >
                Importar IDs
              </button>
            </div>
            {errorImportacion && <p role="alert">{errorImportacion}</p>}
          </div>

          <div style={{ marginTop: "10px" }}>
            <label htmlFor="nuevo-integrante">Integrantes (2 a 4 héroes)</label>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                id="nuevo-integrante"
                type="number"
                min={1}
                value={nuevoId}
                onChange={(e) => setNuevoId(e.target.value)}
                placeholder="ID de héroe..."
                disabled={isSubmitting || integrantesActuales.length >= 4}
                style={estiloInputOscuro}
              />
              <button
                type="button"
                onClick={agregarIntegranteManual}
                disabled={isSubmitting || integrantesActuales.length >= 4}
                style={estiloBotonSecundario}
              >
                Añadir ID
              </button>
            </div>
          </div>
        </details>

        {errors.integrantes && (
          <p
            role="alert"
            style={{ color: "#f29b9b", fontSize: "12px", marginBottom: "10px" }}
          >
            {errors.integrantes.message ?? errors.integrantes.root?.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            width: "100%",
            padding: "14px 18px",
            borderRadius: "8px",
            border: "none",
            background: "#e2c47d",
            color: "#162019",
            fontWeight: 600,
            fontSize: "14px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>{isSubmitting ? "Guardando equipo..." : "Guardar equipo"}</span>
          <span>↗</span>
        </button>

        {!sesion && (
          <p
            style={{
              fontSize: "11px",
              color: "#9cb0a7",
              marginTop: "10px",
              lineHeight: 1.5,
            }}
          >
            <Link href="/ingresar" style={{ color: "#d8c68e" }}>
              Inicia sesión
            </Link>{" "}
            para registrar y asignar el escuadrón en la API.
          </p>
        )}
      </form>

      {errorServidor && (
        <div
          role="alert"
          style={{ color: "#f29b9b", fontSize: "12px", marginTop: "10px" }}
        >
          <p>{errorServidor}</p>
        </div>
      )}

      {equipoCreado && (
        <div
          role="status"
          style={{
            marginTop: "12px",
            padding: "12px",
            borderRadius: "8px",
            background: "#1c302b",
            border: "1px solid #4c785c",
            fontSize: "12px",
          }}
        >
          <p style={{ margin: "0 0 8px" }}>
            Equipo guardado: <strong>{equipoCreado.nombre}</strong> (ID #
            {equipoCreado.id}) · Coste {equipoCreado.coste} · Potencia{" "}
            {equipoCreado.potencia}
          </p>

          {motivosBloqueo.length > 0 && (
            <ul
              style={{
                margin: "0 0 10px",
                paddingLeft: "18px",
                color: "#f2c67d",
                lineHeight: 1.6,
              }}
            >
              {motivosBloqueo.map((motivo) => (
                <li key={motivo}>{motivo}</li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => void manejarAsignacion()}
            disabled={
              asignando ||
              !listaParaDesplegar ||
              formacionCambioDespuesDeGuardar
            }
            style={{
              ...estiloBotonSecundario,
              width: "100%",
              background:
                asignando ||
                !listaParaDesplegar ||
                formacionCambioDespuesDeGuardar
                  ? "#2c3d37"
                  : "#cee6a7",
              color:
                asignando ||
                !listaParaDesplegar ||
                formacionCambioDespuesDeGuardar
                  ? "#8fa39a"
                  : "#162019",
              fontWeight: 600,
              cursor:
                asignando ||
                !listaParaDesplegar ||
                formacionCambioDespuesDeGuardar
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {asignando ? "Asignando…" : "Asignar a la misión"}
          </button>
        </div>
      )}

      {errorAsignacion && (
        <div role="alert" style={{ color: "#f29b9b", fontSize: "12px" }}>
          <p>Error GraphQL al asignar: {errorAsignacion}</p>
          <button
            type="button"
            style={estiloBotonSecundario}
            onClick={() => void manejarAsignacion()}
            disabled={asignando}
          >
            Reintentar asignación
          </button>
        </div>
      )}

      {asignacionCreada && (
        <p role="status" style={{ color: "#cee6a7", fontSize: "12px" }}>
          Asignación #{asignacionCreada.id} confirmada: Equipo #
          {asignacionCreada.equipoId} → Misión #{asignacionCreada.misionId}.
        </p>
      )}
    </aside>
  );
}
