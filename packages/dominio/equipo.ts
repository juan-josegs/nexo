import type { Heroe } from "./tipos";
import { reclutar } from "./reclutar";

export type AccionEquipo =
  | { tipo: "reclutar"; heroe: Heroe }
  | { tipo: "quitar"; id: number }
  | { tipo: "limpiar" };

export function equipoReducer(estado: Heroe[], accion: AccionEquipo): Heroe[] {
  switch (accion.tipo) {
    case "reclutar":
      return reclutar(estado, accion.heroe);
    case "quitar":
      return estado.filter((h) => h.id !== accion.id);
    case "limpiar":
      return [];
  }
}