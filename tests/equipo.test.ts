import { describe, it, expect } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";

describe("equipoReducer", () => {
  it("añade integrantes sin mutar el arreglo original", () => {
    const inicial: number[] = [];
    const trasPrimero = equipoReducer(inicial, { tipo: "añadir", id: 1 });

    expect(trasPrimero).toEqual([1]);
    expect(inicial).toEqual([]);
    expect(trasPrimero).not.toBe(inicial);

    const trasSegundo = equipoReducer(trasPrimero, { tipo: "añadir", id: 2 });

    expect(trasSegundo).toEqual([1, 2]);
    expect(trasPrimero).toEqual([1]);
    expect(trasSegundo).not.toBe(trasPrimero);
  });

  it("ignora IDs duplicados sin alterar el estado", () => {
    const estado = [1, 2];
    const resultado = equipoReducer(estado, { tipo: "añadir", id: 1 });

    expect(resultado).toEqual([1, 2]);
    expect(estado).toEqual([1, 2]);
  });

  it("permite hasta 4 integrantes y rechaza un quinto", () => {
    const equipoCompleto = [1, 2, 3, 4];
    const resultado = equipoReducer(equipoCompleto, { tipo: "añadir", id: 5 });

    expect(resultado).toEqual([1, 2, 3, 4]);
    expect(resultado).toHaveLength(4);
    expect(equipoCompleto).toEqual([1, 2, 3, 4]);
  });

  it("retira un integrante por ID sin mutar el estado recibido", () => {
    const estado = [1, 2, 3, 4];
    const resultado = equipoReducer(estado, { tipo: "retirar", id: 2 });

    expect(resultado).toEqual([1, 3, 4]);
    expect(estado).toEqual([1, 2, 3, 4]);
    expect(resultado).not.toBe(estado);
  });

  it("mantiene el equipo intacto al intentar retirar un ID inexistente", () => {
    const estado = [1, 3, 4];
    const resultado = equipoReducer(estado, { tipo: "retirar", id: 99 });

    expect(resultado).toEqual([1, 3, 4]);
    expect(estado).toEqual([1, 3, 4]);
  });

  it("vacía el equipo por completo sin mutar el arreglo previo", () => {
    const estado = [1, 2, 3];
    const resultado = equipoReducer(estado, { tipo: "vaciar" });

    expect(resultado).toEqual([]);
    expect(estado).toEqual([1, 2, 3]);
    expect(resultado).not.toBe(estado);
  });
});
