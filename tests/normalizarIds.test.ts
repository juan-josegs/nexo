import { describe, expect, it } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("normalizarIds", () => {
  it("filtra tipos no numéricos, cero, negativos, decimales y duplicados conservando orden", () => {
    const entrada: unknown = [
      2,
      "2",
      0,
      -3,
      1.5,
      true,
      false,
      null,
      undefined,
      NaN,
      Infinity,
      2,
      9,
    ];
    expect(normalizarIds(entrada)).toEqual([2, 9]);
  });

  it("devuelve arreglo vacío cuando la entrada no es un array", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds(undefined)).toEqual([]);
    expect(normalizarIds("2,9")).toEqual([]);
    expect(normalizarIds({ id: 1 })).toEqual([]);
    expect(normalizarIds(42)).toEqual([]);
  });

  it("no muta el arreglo de entrada", () => {
    const original = [5, 3, 5, 1];
    const copia = [...original];
    const resultado = normalizarIds(original);

    expect(resultado).toEqual([5, 3, 1]);
    expect(original).toEqual(copia);
  });
});
