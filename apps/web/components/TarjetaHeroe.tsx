"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
};

export function TarjetaHeroe({ heroe, seleccionada = false }: Props) {
  const { ids, despachar } = useEquipo();
  const estaSeleccionada = seleccionada || ids.includes(heroe.id);

  return (
    <article
      className={`${styles.tarjeta} ${estaSeleccionada ? styles.seleccionada : ""}`}
    >
      <div className={styles.cuerpo}>
        <span className={styles.rol}>
          {heroe.rol} · Coste {heroe.coste}
        </span>
        <h3 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <p>
          FUE {heroe.fuerza} · INT {heroe.inteligencia} · VEL {heroe.velocidad}
        </p>
        <button
          type="button"
          className="boton-primario"
          onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
        >
          Reclutar
        </button>
      </div>
    </article>
  );
}
