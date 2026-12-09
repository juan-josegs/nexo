export type Credenciales = { usuario: string; clave: string };

export type Usuario = {
  id: number;
  usuario: string;
  rol: "operador" | "coordinador";
};

export type Sesion = {
  token: string;
  expiraEn: string;
  usuario: Usuario;
};

const API_BASE = (
  (typeof process !== "undefined"
    ? process.env?.NEXT_PUBLIC_NEXO_API
    : undefined) ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");

type ErrorApi = Error & {
  status?: number;
  mensaje?: string;
};

async function lanzarErrorHttp(respuesta: Response): Promise<never> {
  let mensajeApi: string | undefined;

  try {
    const cuerpo = await respuesta.json();
    if (cuerpo && typeof cuerpo === "object") {
      const c = cuerpo as Record<string, unknown>;
      if (typeof c.mensaje === "string") {
        mensajeApi = c.mensaje;
      } else if (typeof c.message === "string") {
        mensajeApi = c.message;
      } else if (c.error && typeof c.error === "object") {
        const errObj = c.error as Record<string, unknown>;
        if (typeof errObj.mensaje === "string") {
          mensajeApi = errObj.mensaje;
        } else if (typeof errObj.message === "string") {
          mensajeApi = errObj.message;
        }
      } else if (typeof c.error === "string") {
        mensajeApi = c.error;
      }
    }
  } catch {
    // Si el cuerpo no es JSON, mantenemos el mensaje HTTP por defecto
  }

  const textoFinal = mensajeApi
    ? `HTTP ${respuesta.status}: ${mensajeApi}`
    : `Error HTTP ${respuesta.status}`;

  const error = new Error(textoFinal) as ErrorApi;
  error.status = respuesta.status;
  if (mensajeApi) {
    error.mensaje = mensajeApi;
  }
  throw error;
}

export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  const respuesta = await fetch(`${API_BASE}/auth/registro`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    await lanzarErrorHttp(respuesta);
  }

  return (await respuesta.json()) as Sesion;
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  const respuesta = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    await lanzarErrorHttp(respuesta);
  }

  return (await respuesta.json()) as Sesion;
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  const respuesta = await fetch(`${API_BASE}/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!respuesta.ok) {
    await lanzarErrorHttp(respuesta);
  }

  return (await respuesta.json()) as Usuario;
}

export async function cerrarSesion(token: string): Promise<void> {
  const respuesta = await fetch(`${API_BASE}/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!respuesta.ok) {
    await lanzarErrorHttp(respuesta);
  }

  if (respuesta.status === 204) {
    return undefined;
  }

  return undefined;
}
