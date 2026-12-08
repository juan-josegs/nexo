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

  return await respuesta.json();
}
