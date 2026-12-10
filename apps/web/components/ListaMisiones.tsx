"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export type MisionCampana = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  descripcion?: string;
  rolesRequeridos?: string[];
  riesgo?: string;
  lugarId?: number;
};

const LUGARES: Record<number, string> = {
  1: "Puerto Cristal",
  2: "Torres del Mirador",
  3: "Distrito Subterráneo",
};

export function ListaMisiones({ misiones }: { misiones: MisionCampana[] }) {
  const [misionActiva, setMisionActiva] = useState<MisionCampana | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialogo = dialogRef.current;
    if (!dialogo) return;

    if (misionActiva) {
      if (!dialogo.open) {
        dialogo.showModal();
      }
    } else if (dialogo.open) {
      dialogo.close();
    }
  }, [misionActiva]);

  const indiceActiva = misionActiva
    ? misiones.findIndex((m) => m.id === misionActiva.id)
    : 0;

  return (
    <>
      <div className="misiones">
        {misiones.map((mision, index) => {
          const numeroOperacion = String(index + 1).padStart(2, "0");
          const claseEscenario = `escenario-${(index % 6) + 1}`;
          const riesgoTexto = mision.riesgo ?? "Moderado";
          const potenciaMin = mision.objetivo ?? 180 + index * 15;

          return (
            <button
              key={mision.id}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setMisionActiva(mision);
              }}
              className={`mision dossier-tarjeta ${index === 0 ? "activa" : ""}`}
              style={{
                cursor: "pointer",
                textAlign: "left",
                font: "inherit",
                color: "inherit",
                width: "100%",
                padding: 0,
              }}
            >
              <div className={`mini-escenario ${claseEscenario}`}>
                <span className="riesgo-mision">Riesgo {riesgoTexto}</span>
                {index === 0 && (
                  <span className="mision-elegida">Prioritaria</span>
                )}
              </div>

              <div className="resumen-mision">
                <small>OPERACIÓN {numeroOperacion}</small>
                <h3>{mision.nombre}</h3>
                <p>
                  {mision.descripcion ??
                    "Despliega un escuadrón equilibrado para asegurar el sector."}
                </p>

                <div className="cifras-mision">
                  <span>
                    <b>2–4</b>héroes
                  </span>
                  <span>
                    <b>{mision.presupuesto}</b>créditos máx.
                  </span>
                  <span>
                    <b>{potenciaMin}</b>potencia mín.
                  </span>
                </div>

                {mision.rolesRequeridos &&
                  mision.rolesRequeridos.length > 0 && (
                    <div className="roles-tarjeta">
                      <span>Necesitas</span>
                      {mision.rolesRequeridos.map((rol) => (
                        <strong key={rol}>{rol}</strong>
                      ))}
                    </div>
                  )}

                <span className="abrir-mision">
                  Ver briefing y requisitos <span>↗</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className="briefing"
        onClose={() => setMisionActiva(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setMisionActiva(null);
          }
        }}
      >
        {misionActiva && (
          <>
            <div className="briefing-portada">
              <img
                src="/imagenes/ciudad-misiones.png"
                alt={`Escenario de ${misionActiva.nombre}`}
              />
              <button
                type="button"
                className="briefing-cerrar"
                onClick={() => setMisionActiva(null)}
              >
                Cerrar ×
              </button>
              <div className="briefing-titular">
                <span>
                  EXPEDIENTE DE MISIÓN /{" "}
                  {String(indiceActiva + 1).padStart(2, "0")}
                </span>
                <h2>{misionActiva.nombre}</h2>
                <p>
                  Riesgo {(misionActiva.riesgo ?? "moderado").toLowerCase()} ·{" "}
                  {LUGARES[misionActiva.lugarId ?? 1] ?? "Ciudad Nexo"}
                </p>
              </div>
            </div>

            <div className="briefing-cuerpo">
              <div className="briefing-objetivo">
                <span className="etiqueta-briefing">Tu objetivo</span>
                <p>
                  {misionActiva.descripcion ??
                    "Asegura la zona y cumple los parámetros operativos."}
                </p>
                <p className="explicacion-briefing">
                  Tu tarea es preparar un equipo que pueda atender esta
                  operación. La misión queda lista cuando cumples{" "}
                  <strong style={{ color: "#f0f4e9" }}>
                    las cuatro condiciones.
                  </strong>
                </p>
              </div>

              <h3>Condiciones para completar la misión</h3>
              <div className="condiciones-mision">
                <dl>
                  <div>
                    <dt>Integrantes</dt>
                    <dd>
                      2–4 <span>héroes</span>
                    </dd>
                    <small>Sin unidades repetidas</small>
                  </div>
                  <div>
                    <dt>Presupuesto máximo</dt>
                    <dd>
                      {misionActiva.presupuesto} <span>créditos</span>
                    </dd>
                    <small>Coste total del equipo</small>
                  </div>
                  <div>
                    <dt>Potencia mínima</dt>
                    <dd>
                      {misionActiva.objetivo} <span>pts</span>
                    </dd>
                    <small>Suma de FUE + INT + VEL</small>
                  </div>
                </dl>
              </div>

              {misionActiva.rolesRequeridos &&
                misionActiva.rolesRequeridos.length > 0 && (
                  <div className="roles-requeridos">
                    <span>Roles requeridos en el escuadrón</span>
                    <div>
                      {misionActiva.rolesRequeridos.map((rol) => (
                        <strong key={rol}>{rol}</strong>
                      ))}
                    </div>
                    <p>
                      Debes incluir al menos un agente con cada uno de estos
                      roles para autorizar la operación.
                    </p>
                  </div>
                )}

              <details className="formula-mision">
                <summary>¿Cómo se calcula la potencia?</summary>
                <p>
                  La potencia total del escuadrón es la suma de Fuerza,
                  Inteligencia y Velocidad de cada héroe reclutado.
                </p>
              </details>
            </div>

            <div
              style={{
                position: "sticky",
                bottom: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "16px",
                padding: "18px 36px",
                background: "#0d1b1b",
                borderTop: "1px solid #354b41",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  color: "#bfd0c3",
                  maxWidth: "340px",
                  lineHeight: 1.5,
                }}
              >
                Conservaremos tu equipo y revisaremos estas nuevas condiciones.
              </p>
              <Link
                href={`/formacion/${misionActiva.id}`}
                className="primario"
                style={{ textDecoration: "none", flexShrink: 0 }}
              >
                Formar equipo para esta misión <span>↗</span>
              </Link>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
