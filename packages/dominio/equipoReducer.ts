export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (estado.includes(accion.id) || estado.length >= 4) {
        return estado;
      }
      return [...estado, accion.id];
    case "retirar":
      return estado.filter((id) => id !== accion.id);
    case "vaciar":
      return [];
  }
}
