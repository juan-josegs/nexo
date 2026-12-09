"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSesion } from "../../context/sesion";
import {
  actualizarEquipo,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
} from "../../lib/operaciones";

type Equipo = {
  id: number;
  nombre: string;
  integrantes?: number[];
};

type Asignacion = {
  id: number;
  equipoId?: number;
  equipo_id?: number;
  misionId?: number;
  mision_id?: number;
};

async function obtenerDatosServidor(token: string) {
  const [listaEq, listaAsig] = await Promise.all([
    listarEquipos(token),
    listarAsignaciones(token),
  ]);
  return {
    equipos: listaEq as Equipo[],
    asignaciones: listaAsig as Asignacion[],
  };
}

export default function MisEquipos() {
  const { sesion, limpiarSesion } = useSesion();
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recargaManual, setRecargaManual] = useState(0);

  const manejarErrorApi = useCallback(
    (err: unknown, respaldo: string) => {
      const apiErr = err as Error & { status?: number };
      if (apiErr.status === 401) {
        limpiarSesion();
        return;
      }
      if (apiErr.status === 409) {
        setError(
          "No se puede eliminar el equipo (409): elimina primero sus asignaciones activas.",
        );
        return;
      }
      setError(apiErr instanceof Error ? apiErr.message : respaldo);
    },
    [limpiarSesion],
  );

  const tokenActual = sesion?.token;

  useEffect(() => {
    if (!tokenActual) return;
    let cancelado = false;

    Promise.resolve()
      .then(() => {
        if (cancelado) return null;
        setCargando(true);
        setError(null);
        return obtenerDatosServidor(tokenActual);
      })
      .then((datos) => {
        if (cancelado || !datos) return;
        setEquipos(datos.equipos);
        setAsignaciones(datos.asignaciones);
      })
      .catch((err: unknown) => {
        if (cancelado) return;
        manejarErrorApi(err, "Error al cargar equipos y asignaciones.");
      })
      .finally(() => {
        if (!cancelado) {
          setCargando(false);
        }
      });

    return () => {
      cancelado = true;
    };
  }, [tokenActual, recargaManual, manejarErrorApi]);

  async function refrescarAhora(token: string) {
    const datos = await obtenerDatosServidor(token);
    setEquipos(datos.equipos);
    setAsignaciones(datos.asignaciones);
  }

  async function guardarEdicion(id: number) {
    if (!sesion?.token) return;
    const nombreLimpio = nuevoNombre.trim();
    if (!nombreLimpio) {
      setError("El nombre del equipo no puede estar vacío.");
      return;
    }

    setCargando(true);
    setError(null);
    try {
      await actualizarEquipo(sesion.token, id, { nombre: nombreLimpio });
      setEditandoId(null);
      setNuevoNombre("");
      await refrescarAhora(sesion.token);
    } catch (err) {
      manejarErrorApi(err, "No se pudo actualizar el equipo.");
    } finally {
      setCargando(false);
    }
  }

  async function borrarEquipo(id: number) {
    if (!sesion?.token) return;
    setCargando(true);
    setError(null);
    try {
      await eliminarEquipo(sesion.token, id);
      await refrescarAhora(sesion.token);
    } catch (err) {
      manejarErrorApi(err, "Error al eliminar el equipo.");
    } finally {
      setCargando(false);
    }
  }

  async function borrarAsignacion(id: number) {
    if (!sesion?.token) return;
    setCargando(true);
    setError(null);
    try {
      await eliminarAsignacion(sesion.token, id);
      await refrescarAhora(sesion.token);
    } catch (err) {
      manejarErrorApi(err, "Error al eliminar la asignación.");
    } finally {
      setCargando(false);
    }
  }

  if (!sesion) {
    return (
      <main className="pagina">
        <p className="kicker">Operaciones guardadas</p>
        <h1>Mis equipos</h1>
        <p>Debes iniciar sesión para gestionar tus equipos y asignaciones.</p>
        <Link href="/ingresar">Ir a iniciar sesión</Link>
      </main>
    );
  }

  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>

      {cargando && <p role="status">Sincronizando con la API...</p>}

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setRecargaManual((n) => n + 1)}
            disabled={cargando}
          >
            Reintentar
          </button>
        </div>
      )}

      <section>
        <h2>Equipos registrados ({equipos.length})</h2>
        {equipos.length === 0 && !cargando ? (
          <p>Aún no tienes equipos creados.</p>
        ) : (
          <ul>
            {equipos.map((eq) => (
              <li key={eq.id}>
                {editandoId === eq.id ? (
                  <>
                    <input
                      type="text"
                      aria-label="Nombre del equipo"
                      value={nuevoNombre}
                      onChange={(e) => setNuevoNombre(e.target.value)}
                      disabled={cargando}
                    />
                    <button
                      type="button"
                      onClick={() => void guardarEdicion(eq.id)}
                      disabled={cargando}
                    >
                      Guardar cambios
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditandoId(null);
                        setNuevoNombre("");
                      }}
                      disabled={cargando}
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    <strong>{eq.nombre}</strong> (ID #{eq.id})
                    <button
                      type="button"
                      onClick={() => {
                        setEditandoId(eq.id);
                        setNuevoNombre(eq.nombre);
                      }}
                      disabled={cargando}
                    >
                      Editar nombre
                    </button>
                    <button
                      type="button"
                      onClick={() => void borrarEquipo(eq.id)}
                      disabled={cargando}
                    >
                      Eliminar
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Asignaciones ({asignaciones.length})</h2>
        {asignaciones.length === 0 && !cargando ? (
          <p>No hay asignaciones registradas.</p>
        ) : (
          <ul>
            {asignaciones.map((asig) => (
              <li key={asig.id}>
                Asignación #{asig.id} · Equipo{" "}
                {asig.equipoId ?? asig.equipo_id ?? "?"} → Misión{" "}
                {asig.misionId ?? asig.mision_id ?? "?"}
                <button
                  type="button"
                  onClick={() => void borrarAsignacion(asig.id)}
                  disabled={cargando}
                >
                  Eliminar asignación
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
