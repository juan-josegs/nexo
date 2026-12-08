import type { Heroe } from "./tipos";

export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  if (equipo.length >= 4 || equipo.some((h) => h.id === heroe.id)) {
    return equipo;
  }

  return [...equipo, heroe];
}

export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((total, coste) => total + coste, 0);
}
