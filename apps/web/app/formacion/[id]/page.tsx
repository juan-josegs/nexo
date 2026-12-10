import Link from "next/link";
import type { Heroe } from "../../../../../packages/dominio/tipos";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";

type Props = {
  params: Promise<{ id: string }>;
};

type Mision = {
  id: number;
  nombre: string;
  objetivo: string;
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

  return (
    <main className="pagina tema-formacion vista-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker" style={{ marginTop: "12px" }}>
        PREPARACIÓN DEL ESCUADRÓN
      </p>
      <h1>{misionActual ? misionActual.nombre : `Formación · misión ${id}`}</h1>
      <p style={{ color: "#b9ccc4", marginBottom: "24px" }}>
        {misionActual?.objetivo ??
          "Recluta tus unidades. Equilibra los roles. Prepara la operación."}
      </p>

      <section
        style={{
          position: "relative",
          minHeight: "240px",
          borderRadius: "14px",
          overflow: "hidden",
          marginBottom: "32px",
          border: "1px solid #2b4040",
          background:
            "linear-gradient(0deg, #0b1617dc, #10252355 70%), url(/imagenes/ciudad-misiones.png) center 50% / cover",
          padding: "20px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "11px",
            letterSpacing: "1.5px",
            color: "#d6e1d8",
          }}
        >
          <span>CUARTEL DE OPERACIONES</span>
          <span>{misionActual?.riesgo ?? "Riesgo moderado"}</span>
        </div>
      </section>

      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo heroes={heroes} />
        </section>
        <PanelEquipo misionId={misionId} heroes={heroes} />
      </div>
    </main>
  );
}
