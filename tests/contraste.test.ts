import { describe, expect, it } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

describe("Contraste de paleta NEXO (WCAG 2.2 AA)", () => {
  it("calcula extremos y casos de referencia", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBe(1);
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
    expect(contraste("#c9ee85", "#0c181a")).toBe(13.82);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("rechaza hexadecimales inválidos", () => {
    expect(() => luminancia("c9ee85")).toThrow();
    expect(() => luminancia("#12345")).toThrow();
    expect(() => luminancia("#zzzzzz")).toThrow();
  });

  it("cumple AA en textos sobre superficie (#172c2e)", () => {
    const superficie = "#172c2e";
    expect(cumpleAA("#eef5ec", superficie)).toBe(true); // texto principal
    expect(cumpleAA("#b8c9bc", superficie)).toBe(true); // texto suave
    expect(cumpleAA("#8ea396", superficie)).toBe(true); // texto tenue
  });

  it("cumple AA en acentos sobre fondo (#0c181a) y texto sobre acento (#0c181a)", () => {
    const fondo = "#0c181a";
    const lima = "#c9ee85";
    const oro = "#e5b869";

    expect(cumpleAA(lima, fondo)).toBe(true);
    expect(cumpleAA(fondo, lima)).toBe(true);
    expect(cumpleAA(oro, fondo)).toBe(true);
    expect(cumpleAA(fondo, oro)).toBe(true);
  });

  it("documenta el contraste del borde sutil frente a borde fuerte", () => {
    expect(contraste("#304243", "#0c181a")).toBe(1.71);
    expect(cumpleAA("#304243", "#0c181a", true)).toBe(false);
    expect(cumpleAA("#5a7473", "#0c181a", true)).toBe(true); // --color-borde-fuerte >= 3:1
  });
});
