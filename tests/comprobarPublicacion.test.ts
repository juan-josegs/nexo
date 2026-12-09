import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

describe("comprobarPublicacion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("normaliza barras finales y retorna lista: true cuando ambas responden 200", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 200 } as Response);
    vi.stubGlobal("fetch", fetchMock);

    const res = await comprobarPublicacion(
      "https://nexo-web.vercel.app///",
      "https://api.ejemplo.com/api/nexo/v2/",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://nexo-web.vercel.app/catalogo",
      { method: "GET" },
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.ejemplo.com/api/nexo/v2/salud",
      { method: "GET" },
    );
    expect(res).toEqual({ lista: true, frontend: 200, api: 200 });
  });

  it("retorna lista: false cuando la API responde 503", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ status: 200 } as Response)
      .mockResolvedValueOnce({ status: 503 } as Response);
    vi.stubGlobal("fetch", fetchMock);

    const res = await comprobarPublicacion(
      "https://nexo-web.vercel.app",
      "https://api.ejemplo.com/api/nexo/v2",
    );

    expect(res).toEqual({ lista: false, frontend: 200, api: 503 });
  });

  it("conserva el estado de la API cuando el frontend falla por red", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ status: 200 } as Response);
    vi.stubGlobal("fetch", fetchMock);

    const res = await comprobarPublicacion(
      "https://nexo-web.vercel.app",
      "https://api.ejemplo.com/api/nexo/v2",
    );

    expect(res).toEqual({ lista: false, frontend: null, api: 200 });
  });
});
