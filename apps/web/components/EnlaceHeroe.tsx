import React from "react";

export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`ID de héroe inválido: ${id}`);
  }
  return `/heroes/${id}`;
}

export function EnlaceHeroe({
  heroe,
}: {
  heroe: { id: number; nombre: string };
}) {
  return <a href={rutaHeroe(heroe.id)}>{heroe.nombre}</a>;
}
