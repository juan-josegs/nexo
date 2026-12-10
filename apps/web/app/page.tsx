import Link from "next/link";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";

const API_NEXO =
  process.env.NEXT_PUBLIC_NEXO_API ??
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

type Mision = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: string;
  rolesRequeridos?: string[];
  riesgo?: string;
  potenciaMinima?: number;
  minHeroes?: number;
  maxHeroes?: number;
};

export default async function Campana() {
  const datos = (await cargarCatalogoServidor(API_NEXO)) as {
    misiones?: Mision[];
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
          <div className="misiones">
            {misiones.map((mision, index) => {
              const numeroOperacion = String(index + 1).padStart(2, "0");
              const claseEscenario = `escenario-${(index % 6) + 1}`;
              const riesgoTexto = mision.riesgo ?? "Riesgo moderado";
              const rangoHeroes = `${mision.minHeroes ?? 2}–${mision.maxHeroes ?? 4}`;
              const potenciaMin = mision.potenciaMinima ?? 180 + index * 15;

              return (
                <Link
                  key={mision.id}
                  href={`/formacion/${mision.id}`}
                  className={`mision dossier-tarjeta ${index === 0 ? "activa" : ""}`}
                  aria-label={`Ver misión ${mision.nombre} y sus requisitos`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div className={`mini-escenario ${claseEscenario}`}>
                    <span className="riesgo-mision">{riesgoTexto}</span>
                    {index === 0 && (
                      <span className="mision-elegida">En planificación</span>
                    )}
                  </div>

                  <div className="resumen-mision">
                    <small>OPERACIÓN {numeroOperacion}</small>
                    <h3>{mision.nombre}</h3>
                    <p>{mision.objetivo}</p>

                    <div className="cifras-mision">
                      <span>
                        <b>{rangoHeroes}</b>héroes
                      </span>
                      <span>
                        <b>{mision.presupuesto}</b>créditos máx.
                      </span>
                      <span>
                        <b>{potenciaMin}</b>potencia mín.
                      </span>
                    </div>

                    {mision.rolesRequeridos &&
                      mision.rolesRequeridos.length > 0 && (
                        <div className="roles-tarjeta">
                          <span>Necesitas</span>
                          {mision.rolesRequeridos.map((rol) => (
                            <strong key={rol}>{rol}</strong>
                          ))}
                        </div>
                      )}

                    <span className="abrir-mision">
                      Ver briefing y requisitos <span>↗</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
