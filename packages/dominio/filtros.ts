export function serializarFiltros(nombre: string, rol: string): string {
  const params = new URLSearchParams();
  params.set("nombre", nombre);
  params.set("rol", rol);
  return params.toString();
}
