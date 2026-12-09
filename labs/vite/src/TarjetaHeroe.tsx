import type { Heroe } from "../../../packages/dominio/tipos";

export function TarjetaHeroe({
  heroe,
  onReclutar,
}: {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
}) {
  return (
    <article className="superficie">
      <h2>{heroe.nombre}</h2>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <button
        type="button"
        className="boton-primario"
        onClick={() => onReclutar(heroe)}
      >
        Reclutar
      </button>
    </article>
  );
}
