import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { ListaMisiones, type MisionCampana } from "../components/ListaMisiones";

export const dynamic = "force-dynamic";

const API_NEXO =
  process.env.NEXT_PUBLIC_NEXO_API ??
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

export default async function Campana() {
  const datos = (await cargarCatalogoServidor(API_NEXO)) as {
    misiones?: MisionCampana[];
    heroes?: unknown[];
  };
  const misiones = Array.isArray(datos?.misiones) ? datos.misiones : [];
  const totalHeroes = Array.isArray(datos?.heroes) ? datos.heroes.length : 18;

  return (
    <main id="inicio" className="vista-campana">
      <section className="portada" aria-labelledby="titulo-portada">
        <img
          src="/imagenes/guardianes.png"
          alt="Tres guardianes de Ciudad Nexo en una azotea al anochecer"
        />
        <div className="portada-texto">
          <p className="kicker">CIUDAD NEXO / SECTOR 07</p>
          <h1 id="titulo-portada">
            El mañana
            <br />
            necesita
            <br />
            <em>un equipo.</em>
          </h1>
          <p>
            Elige a quienes harán la diferencia.
            <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          <a className="primario" href="#misiones">
            Elegir una misión <span>↗</span>
          </a>
        </div>
        <div className="pie-portada">
          <span>01 / PROTOCOLO AMANECER</span>
          <span>
            {totalHeroes} AGENTES · {misiones.length || 6} MISIONES
          </span>
        </div>
      </section>

      <div className="cinta">
        <span>UN UNIVERSO ORIGINAL</span>
        <p>Distintos poderes. Un mismo propósito.</p>
        <span>RETO 04 / FRONTEND</span>
      </div>

      <section
        id="misiones"
        className="seccion"
        aria-labelledby="titulo-misiones"
      >
        <div className="titulo">
          <div>
            <p className="kicker">01 / EL OBJETIVO</p>
            <h2 id="titulo-misiones">La ciudad no espera.</h2>
          </div>
          <p>
            Conoce el objetivo y sus condiciones.
            <br />
            Abre una misión antes de reunir a tu equipo.
          </p>
        </div>

        {misiones.length === 0 ? (
          <p>No hay misiones disponibles en este momento.</p>
        ) : (
          <ListaMisiones misiones={misiones} />
        )}
      </section>
    </main>
  );
}