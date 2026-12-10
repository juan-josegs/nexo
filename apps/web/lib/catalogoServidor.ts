type RespuestaPaginada<T> = {
  results?: T[];
  next?: string | null;
};

async function cargarTodasLasMisiones(baseUrl: string): Promise<unknown[]> {
  const acumulado: unknown[] = [];
  const visitadas = new Set<string>();
  let siguienteUrl: string | null = `${baseUrl}/misiones`;

  while (siguienteUrl && !visitadas.has(siguienteUrl)) {
    visitadas.add(siguienteUrl);
    const respuesta = await fetch(siguienteUrl, { cache: "no-store" });
    if (!respuesta.ok) break;

    const datos = (await respuesta.json()) as
      | RespuestaPaginada<unknown>
      | unknown[];
    if (Array.isArray(datos)) {
      acumulado.push(...datos);
      break;
    }

    if (Array.isArray(datos.results)) {
      acumulado.push(...datos.results);
    }
    siguienteUrl = typeof datos.next === "string" ? datos.next : null;
  }

  return acumulado;
}

export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const baseUrl = api.replace(/\/+$/, "");
  const respuesta = await fetch(`${baseUrl}/catalogo`, {
    cache: "no-store",
  });

  if (!respuesta.ok) {
    const error = new Error(
      `Error al cargar el catálogo: ${respuesta.status}`,
    ) as Error & {
      status?: number;
    };
    error.status = respuesta.status;
    throw error;
  }

  const catalogo = (await respuesta.json()) as Record<string, unknown>;
  const misionesPaginadas = await cargarTodasLasMisiones(baseUrl);

  if (misionesPaginadas.length > 0) {
    return {
      ...catalogo,
      misiones: misionesPaginadas,
    };
  }

  return catalogo;
}