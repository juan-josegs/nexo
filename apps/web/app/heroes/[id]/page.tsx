import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerHeroe } from "../../../lib/servicios";

type Props = {
  params: Promise<{ id: string }>;
};

type HeroeDetalle = {
  id: number;
  nombre: string;
  rol?: string;
  coste?: number;
  retrato?: string;
  avatar?: string;
  estadisticas?: Record<string, number | string>;
};

export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idNumerico = Number(id);

  if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
    notFound();
  }

  let heroe: HeroeDetalle;

  try {
    heroe = (await obtenerHeroe(idNumerico)) as HeroeDetalle;
  } catch (error) {
    const err = error as { status?: number };
    if (err.status === 404) {
      notFound();
    }
    throw error;
  }

  const imagen = heroe.retrato ?? heroe.avatar;
  const entradasEstadisticas =
    heroe.estadisticas && typeof heroe.estadisticas === "object"
      ? Object.entries(heroe.estadisticas)
      : [];

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente #{heroe.id}</p>
      <h1>{heroe.nombre}</h1>

      {imagen && (
        <img
          src={imagen}
          alt={`Retrato de ${heroe.nombre}`}
          width={180}
          height={180}
        />
      )}

      <ul>
        {heroe.rol && (
          <li>
            <strong>Rol:</strong> {heroe.rol}
          </li>
        )}
        {typeof heroe.coste === "number" && (
          <li>
            <strong>Coste:</strong> {heroe.coste}
          </li>
        )}
      </ul>

      {entradasEstadisticas.length > 0 && (
        <section>
          <h2>Estadísticas</h2>
          <ul>
            {entradasEstadisticas.map(([clave, valor]) => (
              <li key={clave}>
                <strong>{clave}:</strong> {String(valor)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
