"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/operaciones";
import { equipoSchema, type EntradaEquipo } from "../lib/formulario";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
};

type EquipoCreado = {
  id?: number;
  nombre?: string;
  integrantes?: number[];
};

export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  const { sesion } = useSesion();
  const [nuevoId, setNuevoId] = useState("");
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [equipoCreado, setEquipoCreado] = useState<EquipoCreado | null>(null);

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
      setValue("integrantes", [...integrantesActuales, idNum], {
        shouldValidate: true,
      });
    }
    setNuevoId("");
  }

  function quitarIntegrante(idQuitar: number) {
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

    try {
      const resultado = (await crearEquipo(sesion.token, data)) as EquipoCreado;
      setEquipoCreado(resultado);
    } catch (err) {
      const apiErr = err as Error & { mensaje?: string };
      setErrorServidor(
        apiErr.mensaje ?? apiErr.message ?? "No se pudo guardar el equipo.",
      );
    }
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {integrantesActuales.length} de 4 héroes
      </p>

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
          <p>Error: {errorServidor}</p>
        </div>
      )}

      {equipoCreado && (
        <div role="status">
          <p>
            Equipo guardado: <strong>{equipoCreado.nombre}</strong>
            {typeof equipoCreado.id === "number"
              ? ` (ID #${equipoCreado.id})`
              : ""}
          </p>
        </div>
      )}

      <Pendiente pasos={[5]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos
        con la misión.
      </Pendiente>
      <Pendiente pasos={[21, 22]} titulo="Validación de respuesta y asignación">
        Valida la respuesta con interpretarEquipo (paso 21) y asigna el equipo a
        la misión con asignarEquipo por GraphQL (paso 22) o con crearAsignacion.
      </Pendiente>
    </aside>
  );
}
