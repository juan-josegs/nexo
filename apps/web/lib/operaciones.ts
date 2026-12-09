const API_BASE = (
  (typeof process !== "undefined"
    ? process.env?.NEXT_PUBLIC_NEXO_API
    : undefined) ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");

type ErrorApi = Error & {
  status?: number;
  mensaje?: string;
};

async function peticion<T>(
  ruta: string,
  token: string,
  opciones: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: Record<string, unknown>;
  } = {},
): Promise<T> {
  const { method = "GET", body } = opciones;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (!respuesta.ok) {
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
      // Cuerpo no JSON
    }

    const mensajeFinal = mensajeApi
      ? `HTTP ${respuesta.status}: ${mensajeApi}`
      : `Error HTTP ${respuesta.status}`;

    const error = new Error(mensajeFinal) as ErrorApi;
    error.status = respuesta.status;
    if (mensajeApi) {
      error.mensaje = mensajeApi;
    }
    throw error;
  }

  if (respuesta.status === 204 || method === "DELETE") {
    return undefined as T;
  }

  return (await respuesta.json()) as T;
}

function normalizarLista<T>(datos: unknown): T[] {
  if (Array.isArray(datos)) return datos as T[];
  if (
    datos &&
    typeof datos === "object" &&
    Array.isArray((datos as { results?: unknown }).results)
  ) {
    return (datos as { results: T[] }).results;
  }
  return [];
}

// --- EQUIPOS ---

export async function listarEquipos(token: string) {
  const datos = await peticion<unknown>("/equipos", token, { method: "GET" });
  return normalizarLista(datos);
}

export async function obtenerEquipo(token: string, id: number) {
  return peticion(`/equipos/${id}`, token, { method: "GET" });
}

export async function crearEquipo(
  token: string,
  datos: Record<string, unknown>,
) {
  return peticion("/equipos", token, { method: "POST", body: datos });
}

export async function reemplazarEquipo(
  token: string,
  id: number,
  datos: Record<string, unknown>,
) {
  return peticion(`/equipos/${id}`, token, { method: "PUT", body: datos });
}

export async function actualizarEquipo(
  token: string,
  id: number,
  cambios: Record<string, unknown>,
) {
  return peticion(`/equipos/${id}`, token, { method: "PATCH", body: cambios });
}

export async function eliminarEquipo(token: string, id: number) {
  return peticion<undefined>(`/equipos/${id}`, token, { method: "DELETE" });
}

// --- ASIGNACIONES ---

export async function listarAsignaciones(token: string) {
  const datos = await peticion<unknown>("/asignaciones", token, {
    method: "GET",
  });
  return normalizarLista(datos);
}

export async function obtenerAsignacion(token: string, id: number) {
  return peticion(`/asignaciones/${id}`, token, { method: "GET" });
}

export async function crearAsignacion(
  token: string,
  datos: Record<string, unknown>,
) {
  return peticion("/asignaciones", token, { method: "POST", body: datos });
}

export async function reemplazarAsignacion(
  token: string,
  id: number,
  datos: Record<string, unknown>,
) {
  return peticion(`/asignaciones/${id}`, token, { method: "PUT", body: datos });
}

export async function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Record<string, unknown>,
) {
  return peticion(`/asignaciones/${id}`, token, {
    method: "PATCH",
    body: cambios,
  });
}

export async function eliminarAsignacion(token: string, id: number) {
  return peticion<undefined>(`/asignaciones/${id}`, token, {
    method: "DELETE",
  });
}
