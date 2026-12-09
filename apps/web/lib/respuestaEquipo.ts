export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

export type ResultadoEquipo =
  { ok: true; equipo: Equipo } | { ok: false; error: string };

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function esNumeroFinitoNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }

  const registro = valor as Record<string, unknown>;

  if (!esEnteroPositivo(registro.id)) return false;
  if (!esEnteroPositivo(registro.usuarioId)) return false;
  if (typeof registro.nombre !== "string") return false;

  if (
    !Array.isArray(registro.integrantes) ||
    !registro.integrantes.every(esEnteroPositivo)
  ) {
    return false;
  }

  if (!esNumeroFinitoNoNegativo(registro.coste)) return false;
  if (!esNumeroFinitoNoNegativo(registro.potencia)) return false;

  if (
    !Array.isArray(registro.roles) ||
    !registro.roles.every((rol): rol is string => typeof rol === "string")
  ) {
    return false;
  }

  return true;
}

export function interpretarEquipo(valor: unknown): ResultadoEquipo {
  if (esEquipo(valor)) {
    return { ok: true, equipo: valor };
  }
  return { ok: false, error: "Respuesta inválida" };
}
