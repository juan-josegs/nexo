"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSesion } from "../../context/sesion";

const API_NEXO =
  process.env.NEXT_PUBLIC_NEXO_API ??
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

type MisionCreada = {
  id: number;
  nombre: string;
  lugar?: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

export default function Coordinacion() {
  const { sesion, limpiarSesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [lugar, setLugar] = useState("");
  const [presupuesto, setPresupuesto] = useState(100);
  const [objetivo, setObjetivo] = useState(120);
  const [rolesTexto, setRolesTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creada, setCreada] = useState<MisionCreada | null>(null);

  if (!sesion) {
    return (
      <main className="pagina">
        <p className="kicker">Vista de coordinación</p>
        <h1>Publicar misión</h1>
        <div role="alert" className="superficie">
          <p>
            Debes iniciar sesión con una cuenta coordinadora para acceder a esta
            vista (401).
          </p>
          <Link href="/ingresar" className="boton-primario">
            Ingresar
          </Link>
        </div>
      </main>
    );
  }

  if (sesion.usuario.rol !== "coordinador") {
    return (
      <main className="pagina">
        <p className="kicker">Vista de coordinación</p>
        <h1>Publicar misión</h1>
        <div role="alert" className="superficie">
          <p>
            Acceso denegado (403): tu cuenta tiene rol{" "}
            <strong>{sesion.usuario.rol}</strong> y solo el rol{" "}
            <strong>coordinador</strong> puede publicar misiones.
          </p>
          <Link href="/catalogo" className="boton-primario">
            Volver al catálogo
          </Link>
        </div>
      </main>
    );
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setCreada(null);

    if (!sesion?.token) {
      setError("Debes iniciar sesión con una cuenta coordinadora.");
      return;
    }

    const rolesLimpios = rolesTexto
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);

    if (new Set(rolesLimpios).size !== rolesLimpios.length) {
      setError("Los roles requeridos no deben repetirse.");
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await fetch(`${API_NEXO}/misiones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sesion.token}`,
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          lugar: lugar.trim(),
          presupuesto: Number(presupuesto),
          objetivo: Number(objetivo),
          rolesRequeridos: rolesLimpios,
        }),
      });

      const cuerpo = await respuesta.json().catch(() => ({}));

      if (respuesta.status === 401) {
        limpiarSesion();
        setError("Sesión expirada. Vuelve a iniciar sesión.");
        return;
      }

      if (respuesta.status === 403) {
        setError(
          "Acceso denegado (403): solo el rol coordinador puede publicar misiones.",
        );
        return;
      }

      if (!respuesta.ok) {
        const detalle =
          typeof cuerpo?.error === "string"
            ? cuerpo.error
            : `Error HTTP ${respuesta.status} al publicar la misión.`;
        setError(detalle);
        return;
      }

      setCreada(cuerpo as MisionCreada);
      setNombre("");
      setLugar("");
      setRolesTexto("");
    } catch {
      setError("Error de red al conectar con la central.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>

      <form onSubmit={manejarEnvio} className="superficie">
        <div>
          <label htmlFor="mision-nombre">Nombre de la misión</label>
          <input
            id="mision-nombre"
            type="text"
            required
            minLength={3}
            maxLength={80}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="mision-lugar">Lugar o sector</label>
          <input
            id="mision-lugar"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={lugar}
            onChange={(e) => setLugar(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="mision-presupuesto">Presupuesto (1 a 1000)</label>
          <input
            id="mision-presupuesto"
            type="number"
            required
            min={1}
            max={1000}
            value={presupuesto}
            onChange={(e) => setPresupuesto(Number(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor="mision-objetivo">
            Objetivo de potencia (1 a 400)
          </label>
          <input
            id="mision-objetivo"
            type="number"
            required
            min={1}
            max={400}
            value={objetivo}
            onChange={(e) => setObjetivo(Number(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor="mision-roles">
            Roles requeridos (separados por coma, sin repetir)
          </label>
          <input
            id="mision-roles"
            type="text"
            placeholder="Vanguardia, Soporte"
            value={rolesTexto}
            onChange={(e) => setRolesTexto(e.target.value)}
          />
        </div>

        <button type="submit" className="boton-primario" disabled={enviando}>
          {enviando ? "Publicando..." : "Publicar misión"}
        </button>
      </form>

      {error && (
        <div role="alert">
          <p>{error}</p>
        </div>
      )}

      {creada && (
        <section role="status" className="superficie">
          <h2>Misión publicada</h2>
          <p>
            #{creada.id} · {creada.nombre}
          </p>
          <p>
            Presupuesto: {creada.presupuesto} · Objetivo: {creada.objetivo}
          </p>
        </section>
      )}
    </main>
  );
}
