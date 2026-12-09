import Link from "next/link";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo />
          <Pendiente pasos={[17, 25]} titulo="Héroes para reclutar">
            Reutiliza la lista del catálogo con TarjetaHeroe. El botón Reclutar
            despacha
            {' { tipo: "añadir", id } '} y marca la tarjeta como seleccionada.
          </Pendiente>
        </section>
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}
