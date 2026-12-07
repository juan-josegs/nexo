import { useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { CatalogoRespuestaSchema, EstadoCarga } from "../../../packages/dominio/estado";
import type { Heroe } from "../../../packages/dominio/tipos";

export function useCatalogo(url: string) {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setCarga({ estado: "cargando" });

    (async () => {
      try {
        const datos = await cargarJSON<unknown>(url, controller.signal);
        const resultado = CatalogoRespuestaSchema.safeParse(datos);
        if (!resultado.success) {
          throw new Error("Catálogo inválido: los datos no cumplen el esquema");
        }
        setCarga({ estado: "listo", datos: resultado.data.heroes });
      } catch (e) {
        if (!controller.signal.aborted) {
          setCarga({ estado: "error", mensaje: String(e) });
        }
      }
    })();

    return () => controller.abort();
  }, [url, intento]);

  const reintentar = () => setIntento((n) => n + 1);

  return { carga, reintentar };
}
