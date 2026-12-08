export async function cargarJSON<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status}: no se pudo cargar ${url}`);
  }

  return (await response.json()) as T;
}
