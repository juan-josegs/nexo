import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const consulta = texto.trim().toLowerCase();
  if (!consulta) return heroes;

  return heroes.filter((heroe) =>
    heroe.nombre.toLowerCase().includes(consulta),
  );
};
