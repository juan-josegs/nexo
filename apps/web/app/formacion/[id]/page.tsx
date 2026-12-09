import Link from "next/link";
import type { Heroe } from "../../../../../packages/dominio/tipos";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";

type Props = {
  params: Promise<{ id: string }>;
};

type RespuestaCatalogo = {
  heroes?: Heroe[];
};

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  const api =
    process.env.NEXT_PUBLIC_NEXO_API ??
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

  const datos = (await cargarCatalogoServidor(api)) as RespuestaCatalogo;
  const heroes = Array.isArray(datos.heroes) ? datos.heroes : [];

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo heroes={heroes} />
        </section>
        <PanelEquipo misionId={misionId} heroes={heroes} />
      </div>
    </main>
  );
}
