"use client";

import type { CSSProperties } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { EnlaceHeroe } from "./EnlaceHeroe";

type HeroeConArte = Heroe & {
  poder?: string;
  arte?: {
    columna?: number;
    fila?: number;
  };
};

type Props = {
  heroe: HeroeConArte;
  seleccionada?: boolean;
};

export function TarjetaHeroe({ heroe, seleccionada = false }: Props) {
  const { ids, despachar } = useEquipo();
  const estaSeleccionada = seleccionada || ids.includes(heroe.id);

  const col = heroe.arte?.columna ?? (heroe.id - 1) % 6;
  const fila = heroe.arte?.fila ?? Math.floor((heroe.id - 1) / 6);

  const estiloRetrato = {
    "--col": col,
    "--fila": fila,
    width: "auto",
    height: "92%",
    aspectRatio: "3 / 4",
    backgroundImage: "url(/imagenes/cuerpos-completos.png)",
    backgroundSize: "600% 300%",
    backgroundPosition: `calc(${col} * 20%) calc(${fila} * 50%)`,
    backgroundRepeat: "no-repeat",
  } as CSSProperties;

  return (
    <article className={`heroe ${estaSeleccionada ? "seleccionado" : ""}`}>
      <div
        className="visual-heroe"
        style={{
          height: "330px",
          display: "grid",
          placeItems: "center",
          background:
            "radial-gradient(circle at 50% 45%, #233b3d 0%, #152628 75%)",
        }}
      >
        <span className="rol-badge">{heroe.rol}</span>
        <div className="retrato" style={estiloRetrato} />
        <span className="estado-agente">
          {estaSeleccionada ? "En tu equipo" : "Disponible"}
        </span>
      </div>

      <div className="heroe-info">
        <div className="identidad">
          <div>
            <small>{heroe.poder ?? "Operativo"}</small>
            <h3 className="nombre" style={{ margin: 0 }}>
              <EnlaceHeroe heroe={heroe} />
            </h3>
          </div>
          <div className="precio">
            <b>{heroe.coste}</b>
            <span>créditos</span>
          </div>
        </div>

        <div className="estadisticas">
          <div>
            <span>
              <span>FUE</span>
              <b>{heroe.fuerza}</b>
            </span>
            <meter min={0} max={100} value={heroe.fuerza} />
          </div>
          <div>
            <span>
              <span>INT</span>
              <b>{heroe.inteligencia}</b>
            </span>
            <meter min={0} max={100} value={heroe.inteligencia} />
          </div>
          <div>
            <span>
              <span>VEL</span>
              <b>{heroe.velocidad}</b>
            </span>
            <meter min={0} max={100} value={heroe.velocidad} />
          </div>
        </div>

        <button
          type="button"
          className="boton-primario"
          style={{ width: "100%", marginTop: "16px" }}
          onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
        >
          {estaSeleccionada ? "Reclutado" : "Reclutar"}
        </button>
      </div>
    </article>
  );
}
