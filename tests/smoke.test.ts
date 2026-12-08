import { describe, expect, it } from "vitest";
import { filtrarHeroes } from "../packages/dominio/filtrar";

describe("dominio: filtrarHeroes", () => {
  it("filtra héroes por coincidencia en el nombre sin distinguir mayúsculas", () => {
    const heroes = [
      { id: 1, nombre: "Voltaria", rol: "Soporte", coste: 25, potencia: 70 },
      { id: 2, nombre: "Raíz", rol: "Vanguardia", coste: 30, potencia: 80 },
    ];

    const resultado = filtrarHeroes(heroes, "raíz");
    expect(resultado).toHaveLength(1);
    expect(resultado[0].nombre).toBe("Raíz");
  });
});
