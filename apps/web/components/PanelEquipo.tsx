"use client";

import { useCallback, useEffect, useState } from "react";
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
import { obtenerHeroes } from "../lib/servicios";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";

type Props = {
  misionId: number;
};

export function PanelEquipo({ misionId }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion } = useSesion();
  const [nuevoId, setNuevoId] = useState("");
  const [seleccionImportada, setSeleccionImportada] = useState("");
  const [errorImportacion, setErrorImportacion] = useState<string | null>(null);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [equipoCreado, setEquipoCreado] = useState<Equipo | null>(null);
  const [catalogoHeroes, setCatalogoHeroes] = useState<Heroe[]>([]);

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

  useEffect(() => {
    let cancelado = false;
    obtenerHeroes(1)
      .then((datos: unknown) => {
        if (cancelado) return;
        const lista = Array.isArray(datos)
          ? (datos as Heroe[])
          : Array.isArray((datos as { results?: Heroe[] })?.results)
            ? ((datos as { results: Heroe[] }).results ?? [])
            : [];
        setCatalogoHeroes(lista);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, []);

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
  const heroesSeleccionados = catalogoHeroes.filter((h) =>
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

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {integrantesActuales.length} de 4 héroes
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
          <div>
            <h2>{mision.nombre}</h2>
            <p>Lugar: {mision.lugar.nombre}</p>
            <ul>
              {mision.heroes.map((h) => (
                <li key={h.id}>
                  {h.nombre} ({h.rol})
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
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

          <ul>
            {integrantesActuales.map((idHeroe, indice) => (
              <li key={`${idHeroe}-${indice}`}>
                <input
                  type="hidden"
                  value={idHeroe}
                  {...register(`integrantes.${indice}`, {
                    valueAsNumber: true,
                  })}
                />
                <span>Héroe #{idHeroe}</span>
                <button
                  type="button"
                  onClick={() => quitarIntegrante(idHeroe)}
                  disabled={isSubmitting}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>

          {errors.integrantes && (
            <p role="alert">
              {errors.integrantes.message ?? errors.integrantes.root?.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting}>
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

      <section aria-label="Presupuesto, potencia y roles">
        <h3>Presupuesto, potencia y roles</h3>
        <p>
          Coste: <strong>{resumen.coste}</strong> · Potencia:{" "}
          <strong>{resumen.potencia}</strong>
        </p>
        <p>
          Roles:{" "}
          {resumen.roles.length > 0 ? resumen.roles.join(", ") : "Ninguno"}
        </p>
      </section>
    </aside>
  );
}
