import { useState } from "react";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";
import "./App.css";

interface Unidad {
  id: number;
  nombre: string;
  coste: number;
}

const UNIDADES_DISPONIBLES: Unidad[] = [
  { id: 1, nombre: "Explorador ligero", coste: 20 },
  { id: 2, nombre: "Analista de enlace", coste: 25 },
  { id: 3, nombre: "Especialista táctico", coste: 30 },
  { id: 4, nombre: "Comandante de campo", coste: 40 },
];

const presupuestoLaboratorio = crearPresupuesto(100);

export default function App() {
  useSignals();
  const [reclutados, setReclutados] = useState<Unidad[]>([]);

  function manejarReclutar(unidad: Unidad) {
    if (presupuestoLaboratorio.disponible.value < unidad.coste) return;
    presupuestoLaboratorio.añadir(unidad.coste);
    setReclutados((prev) => [...prev, unidad]);
  }

  function manejarRetirar(indice: number) {
    presupuestoLaboratorio.retirar(indice);
    setReclutados((prev) => prev.filter((_, idx) => idx !== indice));
  }

  return (
    <main className="contenedor">
      <h1 className="titulo">Laboratorio Signals — Presupuesto de Escuadrón</h1>

      <section className="tarjeta">
        <p className="saldo-principal">
          Presupuesto disponible:{" "}
          <strong>{presupuestoLaboratorio.disponible.value}</strong> / 100
        </p>
        <p className="detalle-signal">
          Costes activos en signal: [
          {presupuestoLaboratorio.costes.value.join(", ")}]
        </p>
      </section>

      <section>
        <h2 className="subtitulo">Reclutar unidad</h2>
        <div className="grupo-botones">
          {UNIDADES_DISPONIBLES.map((unidad) => {
            const sinSaldo =
              presupuestoLaboratorio.disponible.value < unidad.coste;
            return (
              <button
                key={unidad.id}
                type="button"
                className="boton"
                disabled={sinSaldo}
                onClick={() => manejarReclutar(unidad)}
              >
                Reclutar {unidad.nombre} (-{unidad.coste})
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="subtitulo">Escuadrón asignado ({reclutados.length})</h2>
        {reclutados.length === 0 ? (
          <p className="texto-vacio">No hay unidades reclutadas.</p>
        ) : (
          <ul className="lista-escuadron">
            {reclutados.map((unidad, indice) => (
              <li key={`${unidad.id}-${indice}`} className="item-escuadron">
                <span>
                  {unidad.nombre} — Coste: <strong>{unidad.coste}</strong>
                </span>
                <button
                  type="button"
                  className="boton boton-retirar"
                  onClick={() => manejarRetirar(indice)}
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
