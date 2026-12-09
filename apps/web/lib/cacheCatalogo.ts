export function crearCacheCatalogo<T>(cargar: () => Promise<T>): {
  obtener: () => Promise<T>;
  invalidar: () => void;
} {
  let promesaActual: Promise<T> | null = null;
  let generacion = 0;

  function obtener(): Promise<T> {
    if (promesaActual !== null) {
      return promesaActual;
    }

    const generacionPeticion = generacion;
    const promesa = cargar().catch((error: unknown) => {
      if (generacionPeticion === generacion) {
        promesaActual = null;
      }
      throw error;
    });

    promesaActual = promesa;
    return promesa;
  }

  function invalidar(): void {
    generacion += 1;
    promesaActual = null;
  }

  return {
    obtener,
    invalidar,
  };
}
