const API_BASE = (
  (typeof process !== "undefined"
    ? process.env?.NEXT_PUBLIC_NEXO_API
    : undefined) ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");

export type HeroeMision = {
  id: number;
  nombre: string;
  rol: string;
};

export type MisionDetalle = {
  nombre: string;
  lugar: {
    nombre: string;
  };
  heroes: HeroeMision[];
};

export type AsignacionCreada = {
  id: number;
  equipoId: number;
  misionId: number;
};

type ErrorGraphQL = {
  message?: string;
};

type RespuestaGraphQL<T> = {
  data?: T;
  errors?: ErrorGraphQL[];
};

type ErrorApi = Error & {
  status?: number;
  mensaje?: string;
};

async function ejecutarGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_BASE}/graphql`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  let cuerpo: RespuestaGraphQL<T> | null = null;
  try {
    cuerpo = (await respuesta.json()) as RespuestaGraphQL<T>;
  } catch {
    // Cuerpo no JSON
  }

  if (
    cuerpo?.errors &&
    Array.isArray(cuerpo.errors) &&
    cuerpo.errors.length > 0
  ) {
    const mensajeGql =
      cuerpo.errors
        .map((e) => e.message)
        .filter(
          (m): m is string => typeof m === "string" && m.trim().length > 0,
        )
        .join("; ") || "Error en la operación GraphQL";

    const error = new Error(mensajeGql) as ErrorApi;
    error.status = respuesta.status;
    error.mensaje = mensajeGql;
    throw error;
  }

  if (!respuesta.ok) {
    const error = new Error(`Error HTTP ${respuesta.status}`) as ErrorApi;
    error.status = respuesta.status;
    throw error;
  }

  if (!cuerpo || cuerpo.data === undefined) {
    throw new Error("Respuesta GraphQL sin campo data");
  }

  return cuerpo.data;
}

const QUERY_MISION = `
  query ConsultarMision($id: Int!) {
    mision(id: $id) {
      nombre
      lugar {
        nombre
      }
      heroes {
        id
        nombre
        rol
      }
    }
  }
`;

const MUTATION_ASIGNAR_EQUIPO = `
  mutation AsignarEquipo($input: AsignarInput!) {
    asignarEquipo(input: $input) {
      id
      equipoId
      misionId
    }
  }
`;

export async function consultarMision(
  id: number,
): Promise<MisionDetalle | null> {
  const data = await ejecutarGraphQL<{ mision: MisionDetalle | null }>(
    QUERY_MISION,
    { id },
  );
  return data.mision;
}

export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number },
): Promise<AsignacionCreada> {
  const data = await ejecutarGraphQL<{ asignarEquipo: AsignacionCreada }>(
    MUTATION_ASIGNAR_EQUIPO,
    { input },
    token,
  );
  return data.asignarEquipo;
}
