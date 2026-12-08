"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/servicios";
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
  const [nombre, setNombre] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [equipoCreado, setEquipoCreado] = useState<EquipoCreado | null>(null);

  async function enviarEquipo() {
    if (!sesion?.token) {
      setError("Debes iniciar sesión antes de guardar un equipo.");
      return;
    }

    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setError("Escribe un nombre para el equipo.");
      return;
    }

    setCargando(true);
    setError(null);
    setEquipoCreado(null);

    try {
      const resultado = (await crearEquipo(sesion.token, {
        nombre: nombreLimpio,
        integrantes: ids,
      })) as EquipoCreado;
      setEquipoCreado(resultado);
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : "No se pudo guardar el equipo.";
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void enviarEquipo();
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>

      <form onSubmit={manejarSubmit}>
        <label htmlFor="nombre-equipo">Nombre del equipo</label>
        <input
          id="nombre-equipo"
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Escuadrón Alfa..."
          disabled={cargando}
        />

        {!sesion ? (
          <p>
            <Link href="/ingresar">Inicia sesión</Link> para guardar el equipo
            en la API.
          </p>
        ) : (
          <button type="submit" disabled={cargando}>
            {cargando ? "Guardando equipo..." : "Guardar equipo"}
          </button>
        )}
      </form>

      {cargando && <p role="status">Enviando equipo al servidor...</p>}

      {error && (
        <div role="alert">
          <p>Error: {error}</p>
          <button
            type="button"
            onClick={() => void enviarEquipo()}
            disabled={cargando}
          >
            Reintentar
          </button>
        </div>
      )}

      {equipoCreado && (
        <div role="status">
          <p>
            Equipo guardado: <strong>{equipoCreado.nombre ?? nombre}</strong>
            {typeof equipoCreado.id === "number"
              ? ` (ID #${equipoCreado.id})`
              : ""}
          </p>
        </div>
      )}

      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar
        cada uno. El reducer del paso 10 impide repetidos y un quinto
        integrante.
      </Pendiente>
      <Pendiente pasos={[5, 20]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos
        con la misión. El nombre del equipo y los integrantes se validan con el
        formulario del paso 20.
      </Pendiente>
      <Pendiente pasos={[18, 21, 22]} titulo="Asignar a la misión">
        Valida la respuesta con interpretarEquipo (paso 21) y asigna el equipo a
        la misión con asignarEquipo por GraphQL (paso 22) o con crearAsignacion.
      </Pendiente>
    </aside>
  );
}
