export type EntradaEquipo = { nombre: string; integrantes: number[] };

const API_BASE = (
  (typeof process !== "undefined"
    ? process.env?.NEXT_PUBLIC_NEXO_API
    : undefined) ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");

type ErrorApi = Error & {
  status?: number;
  mensaje?: string;
};

async function manejarRespuesta<T>(respuesta: Response): Promise<T> {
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

  return (await respuesta.json()) as T;
}

export async function obtenerHeroes(pagina: number) {
  const respuesta = await fetch(`${API_BASE}/heroes?pagina=${pagina}`);
  return manejarRespuesta(respuesta);
}

export async function obtenerHeroe(id: number) {
  const respuesta = await fetch(`${API_BASE}/heroes/${id}`);
  return manejarRespuesta(respuesta);
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  const respuesta = await fetch(`${API_BASE}/equipos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  return manejarRespuesta(respuesta);
}
