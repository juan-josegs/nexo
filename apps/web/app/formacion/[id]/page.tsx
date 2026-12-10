import Link from "next/link";
import type { Heroe } from "../../../../../packages/dominio/tipos";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { PodioCuartel } from "../../../components/PodioCuartel";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";

type Props = {
  params: Promise<{ id: string }>;
};

type Mision = {
  id: number;
  nombre: string;
  objetivo?: string;
  riesgo?: string;
};

type RespuestaCatalogo = {
  heroes?: Heroe[];
  misiones?: Mision[];
};

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  const api =
    process.env.NEXT_PUBLIC_NEXO_API ??
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

  const datos = (await cargarCatalogoServidor(api)) as RespuestaCatalogo;
  const heroes = Array.isArray(datos.heroes) ? datos.heroes : [];
  const misiones = Array.isArray(datos.misiones) ? datos.misiones : [];
  const misionActual = misiones.find((m) => m.id === misionId);

  const descripcionMision =
    typeof misionActual?.objetivo === "string" &&
    Number.isNaN(Number(misionActual.objetivo))
      ? misionActual.objetivo
      : "Recluta tus unidades. Equilibra los roles. Prepara la operación.";

  return (
    <main className="pagina tema-formacion vista-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker" style={{ marginTop: "12px" }}>
        PREPARACIÓN DEL ESCUADRÓN
      </p>
      <h1>{misionActual ? misionActual.nombre : `Formación · misión ${id}`}</h1>
      <p style={{ color: "#b9ccc4", marginBottom: "24px" }}>
        {descripcionMision}
      </p>

      <PodioCuartel heroes={heroes} riesgo={misionActual?.riesgo} />

      <div id="heroes" className="dos-columnas operaciones">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo heroes={heroes} />
        </section>
        <PanelEquipo misionId={misionId} heroes={heroes} />
      </div>
    </main>
  );
}
