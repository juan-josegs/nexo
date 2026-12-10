"use client";

import type { CSSProperties } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";

type HeroeConArte = Heroe & {
  arte?: {
    columna?: number;
    fila?: number;
  };
};

type Props = {
  heroes: HeroeConArte[];
  riesgo?: string;
};

export function PodioCuartel({ heroes, riesgo = "Moderado" }: Props) {
  const { ids, despachar } = useEquipo();

  function irAlArsenal() {
    document.getElementById("heroes")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section
      aria-label="Cuartel de operaciones"
      style={{
        position: "relative",
        isolation: "isolate",
        minHeight: "445px",
        overflow: "hidden",
        borderBlock: "1px solid #a98b514d",
        background: "#12201f",
        marginBottom: "36px",
        borderRadius: "14px",
      }}
    >
      <div className="fondo-cuartel" />
      <div className="niebla-cuartel" />

      <div className="escenario-leyenda">
        <span>CUARTEL DE OPERACIONES</span>
        <span>
          {ids.length}/4 unidades · {riesgo}
        </span>
      </div>

      <div className="unidades">
        {[0, 1, 2, 3].map((indicePlaza) => {
          const idHeroe = ids[indicePlaza];
          const heroe = heroes.find((h) => h.id === idHeroe);

          if (!idHeroe || !heroe) {
            return (
              <div key={`plaza-${indicePlaza}`} className="puesto-unidad">
                <div className="plataforma-unidad" />
                <button
                  type="button"
                  className="unidad-vacia"
                  onClick={irAlArsenal}
                  style={{
                    background: "none",
                    border: 0,
                    cursor: "pointer",
                  }}
                >
                  <span>+</span>
                  <strong>Reclutar unidad</strong>
                  <small>Plaza {indicePlaza + 1}</small>
                </button>
              </div>
            );
          }

          const col = heroe.arte?.columna ?? (heroe.id - 1) % 6;
          const fila = heroe.arte?.fila ?? Math.floor((heroe.id - 1) / 6);

          return (
            <div key={`unidad-${heroe.id}`} className="puesto-unidad">
              <div className="plataforma-unidad" />
              <button
                type="button"
                className="unidad"
                onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                title={`Retirar a ${heroe.nombre} del escuadrón`}
                style={{ cursor: "pointer" }}
              >
                <div
                  className="cuerpo-completo"
                  style={{ "--col": col, "--fila": fila } as CSSProperties}
                />
                <span className="nombre-unidad">
                  {heroe.nombre}
                  <small>{heroe.rol}</small>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      <p className="instruccion-cuartel">
        Haz clic en una unidad desplegada para retirarla o recluta agentes en el
        arsenal inferior.
      </p>
    </section>
  );
}
