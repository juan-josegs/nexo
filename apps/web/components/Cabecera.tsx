"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSesion } from "../context/sesion";
import { cerrarSesion } from "../lib/autenticacion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState<string | null>(null);

  const actual = (href: string) => (ruta === href ? "page" : undefined);

  async function manejarSalir() {
    if (!sesion?.token) return;
    setSaliendo(true);
    setErrorSalida(null);

    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
      router.push("/ingresar");
    } catch (err) {
      const apiErr = err as Error & { status?: number; mensaje?: string };
      if (apiErr.status === 401) {
        limpiarSesion();
        router.push("/ingresar");
        return;
      }
      setErrorSalida(
        apiErr.mensaje ?? apiErr.message ?? "Error de red al cerrar sesión.",
      );
    } finally {
      setSaliendo(false);
    }
  }

  return (
    <header>
      <Link href="/" className="marca">
        NEXO<span>OPERATIONS NETWORK</span>
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link
            key={enlace.href}
            href={enlace.href}
            className={ruta === enlace.href ? "nav-activa" : ""}
            aria-current={actual(enlace.href)}
          >
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link
            href="/coordinacion"
            className={ruta === "/coordinacion" ? "nav-activa" : ""}
            aria-current={actual("/coordinacion")}
          >
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span className="estado">{sesion.usuario.usuario}</span>
          <button
            type="button"
            className="boton-primario"
            onClick={() => void manejarSalir()}
            disabled={saliendo}
          >
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
          {errorSalida && (
            <span role="alert">
              {errorSalida}{" "}
              <button
                type="button"
                onClick={() => void manejarSalir()}
                disabled={saliendo}
              >
                Reintentar
              </button>
            </span>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
