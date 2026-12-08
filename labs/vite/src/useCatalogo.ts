import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";

export type EstadoCarga<T> =
  | { estado: "cargando" }
  | { estado: "listo"; datos: T }
  | { estado: "error"; mensaje: string };

export function useCatalogo(url: string) {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const datos = (await res.json()) as Heroe[];
        setCarga({ estado: "listo", datos });
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setCarga({
          estado: "error",
          mensaje: err instanceof Error ? err.message : "Error desconocido",
        });
      }
    })();

    return () => controller.abort();
  }, [url, intento]);

  function reintentar() {
    setCarga({ estado: "cargando" });
    setIntento((n) => n + 1);
  }

  return { carga, reintentar };
}
