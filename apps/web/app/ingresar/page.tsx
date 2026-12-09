"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSesion } from "../../context/sesion";
import { iniciarSesion, registrarUsuario } from "../../lib/autenticacion";

export default function Ingresar() {
  const router = useRouter();
  const { sesion, guardarSesion } = useSesion();

  const [modo, setModo] = useState<"login" | "registro">("login");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [errorUsuario, setErrorUsuario] = useState<string | null>(null);
  const [errorClave, setErrorClave] = useState<string | null>(null);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorUsuario(null);
    setErrorClave(null);
    setErrorGeneral(null);

    const usuarioLimpio = usuario.trim();
    let valido = true;

    if (!usuarioLimpio) {
      setErrorUsuario("Ingresa tu alias de usuario.");
      valido = false;
    }

    if (!clave) {
      setErrorClave("Ingresa tu clave.");
      valido = false;
    }

    if (!valido) return;

    setCargando(true);
    try {
      const nuevaSesion =
        modo === "login"
          ? await iniciarSesion({ usuario: usuarioLimpio, clave })
          : await registrarUsuario({ usuario: usuarioLimpio, clave });

      guardarSesion(nuevaSesion);
      router.push("/");
    } catch (err) {
      const apiErr = err as Error & { mensaje?: string; status?: number };
      setErrorGeneral(
        apiErr.mensaje ??
          apiErr.message ??
          "No se pudo completar la autenticación.",
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="pagina">
      <p className="kicker">Acceso al cuartel</p>
      <h1>{modo === "login" ? "Ingresar" : "Crear cuenta"}</h1>

      {sesion && (
        <p role="status">
          Sesión activa como <strong>{sesion.usuario.usuario}</strong> (
          {sesion.usuario.rol}).
        </p>
      )}

      <div role="group" aria-label="Modo de acceso">
        <button
          type="button"
          onClick={() => {
            setModo("login");
            setErrorGeneral(null);
          }}
          disabled={cargando || modo === "login"}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          onClick={() => {
            setModo("registro");
            setErrorGeneral(null);
          }}
          disabled={cargando || modo === "registro"}
        >
          Registrar cuenta
        </button>
      </div>

      <form onSubmit={manejarSubmit} noValidate>
        <div>
          <label htmlFor="campo-usuario">Usuario</label>
          <input
            id="campo-usuario"
            name="usuario"
            type="text"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            disabled={cargando}
            aria-invalid={Boolean(errorUsuario)}
          />
          {errorUsuario && <p role="alert">{errorUsuario}</p>}
        </div>

        <div>
          <label htmlFor="campo-clave">Clave</label>
          <input
            id="campo-clave"
            name="clave"
            type="password"
            autoComplete={
              modo === "login" ? "current-password" : "new-password"
            }
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            disabled={cargando}
            aria-invalid={Boolean(errorClave)}
          />
          {errorClave && <p role="alert">{errorClave}</p>}
        </div>

        {errorGeneral && <p role="alert">{errorGeneral}</p>}

        <button type="submit" disabled={cargando}>
          {cargando
            ? "Ingresando…"
            : modo === "login"
              ? "Entrar"
              : "Registrarme"}
        </button>
      </form>
    </main>
  );
}
