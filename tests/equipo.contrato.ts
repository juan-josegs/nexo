type AccionPrueba = { tipo: string; id?: number };
type ReducerPrueba = (estado: number[], accion: AccionPrueba) => number[];

function iguales(a: number[], b: number[]): boolean {
  return (
    Array.isArray(a) &&
    Array.isArray(b) &&
    a.length === b.length &&
    a.every((valor, indice) => valor === b[indice])
  );
}

function ejecutarSinMutar(
  reducer: ReducerPrueba,
  estado: number[],
  accion: AccionPrueba,
): number[] | null {
  const copiaPrevia = [...estado];
  const siguiente = reducer(estado, accion);

  if (!Array.isArray(siguiente)) return null;
  if (!iguales(estado, copiaPrevia)) return null;

  return siguiente;
}

export function probarReducer(reducer: ReducerPrueba): boolean {
  try {
    // 1. Añadir elementos y conservar inmutabilidad
    const e0: number[] = [];
    const e1 = ejecutarSinMutar(reducer, e0, { tipo: "añadir", id: 1 });
    if (!e1 || !iguales(e1, [1])) return false;

    const e2 = ejecutarSinMutar(reducer, e1, { tipo: "añadir", id: 2 });
    if (!e2 || !iguales(e2, [1, 2])) return false;

    // 2. Ignorar IDs duplicados
    const eDup = ejecutarSinMutar(reducer, e2, { tipo: "añadir", id: 1 });
    if (!eDup || !iguales(eDup, [1, 2])) return false;

    // 3. Permitir hasta 4 integrantes y bloquear el quinto
    const e3 = ejecutarSinMutar(reducer, e2, { tipo: "añadir", id: 3 });
    if (!e3 || !iguales(e3, [1, 2, 3])) return false;

    const e4 = ejecutarSinMutar(reducer, e3, { tipo: "añadir", id: 4 });
    if (!e4 || !iguales(e4, [1, 2, 3, 4])) return false;

    const e5 = ejecutarSinMutar(reducer, e4, { tipo: "añadir", id: 5 });
    if (!e5 || !iguales(e5, [1, 2, 3, 4])) return false;

    // 4. Retirar un ID existente sin mutar el estado original
    const eRetirado = ejecutarSinMutar(reducer, e4, { tipo: "retirar", id: 2 });
    if (!eRetirado || !iguales(eRetirado, [1, 3, 4])) return false;

    // Retirar un ID inexistente mantiene el equipo intacto
    const eRetirarInexistente = ejecutarSinMutar(reducer, eRetirado, {
      tipo: "retirar",
      id: 99,
    });
    if (!eRetirarInexistente || !iguales(eRetirarInexistente, [1, 3, 4])) {
      return false;
    }

    // 5. Vaciar el equipo sin mutar el arreglo recibido
    const eVacio = ejecutarSinMutar(reducer, e4, { tipo: "vaciar" });
    if (!eVacio || !iguales(eVacio, [])) return false;

    return true;
  } catch {
    return false;
  }
}
