export interface ModuloPotencia {
  media: (fuerza: number, inteligencia: number, velocidad: number) => number;
  origen: "wasm" | "js-fallback";
}

interface ExportacionesPotenciaWasm extends WebAssembly.Exports {
  media: (fuerza: number, inteligencia: number, velocidad: number) => number;
}

function mediaFallbackJs(
  fuerza: number,
  inteligencia: number,
  velocidad: number,
): number {
  return (fuerza + inteligencia + velocidad) / 3;
}

export async function cargarCalculadorMedia(
  rutaWasm = "/potencia.wasm",
): Promise<ModuloPotencia> {
  try {
    if (
      typeof WebAssembly === "undefined" ||
      typeof WebAssembly.instantiateStreaming !== "function"
    ) {
      throw new Error(
        "WebAssembly.instantiateStreaming no está soportado en este entorno.",
      );
    }

    const respuesta = fetch(rutaWasm);
    const { instance } = await WebAssembly.instantiateStreaming(respuesta, {});
    const exportsWasm = instance.exports as Partial<ExportacionesPotenciaWasm>;

    if (typeof exportsWasm.media !== "function") {
      throw new Error("El módulo WebAssembly no exporta la función 'media'.");
    }

    return {
      media: exportsWasm.media,
      origen: "wasm",
    };
  } catch (error) {
    console.warn(
      "Fallo al cargar potencia.wasm; usando fallback JavaScript:",
      error,
    );
    return {
      media: mediaFallbackJs,
      origen: "js-fallback",
    };
  }
}

export function calcularPotenciaEquipo(
  integrantes: ReadonlyArray<{
    fuerza: number;
    inteligencia: number;
    velocidad: number;
  }>,
  calcularMedia: (
    fuerza: number,
    inteligencia: number,
    velocidad: number,
  ) => number,
): number {
  const sumaMedias = integrantes.reduce(
    (acumulado, heroe) =>
      acumulado +
      calcularMedia(heroe.fuerza, heroe.inteligencia, heroe.velocidad),
    0,
  );
  return Math.round(sumaMedias);
}
