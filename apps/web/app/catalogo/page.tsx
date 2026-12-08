import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";

type RespuestaCatalogo = {
  heroes: Array<{ id: number; nombre: string; rol?: string }>;
};

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default async function Catalogo() {
  const api =
    process.env.NEXT_PUBLIC_NEXO_API ??
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

  const datos = (await cargarCatalogoServidor(api)) as RespuestaCatalogo;
  const heroes = Array.isArray(datos.heroes) ? datos.heroes : [];

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo heroes={heroes} />
    </main>
  );
}
