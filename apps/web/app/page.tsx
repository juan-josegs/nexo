import Image from "next/image";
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
};

export default async function Campana() {
  const datos = (await cargarCatalogoServidor(API_NEXO)) as {
    misiones?: Mision[];
  };
  const misiones = Array.isArray(datos?.misiones) ? datos.misiones : [];

  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada">
        <p className="kicker">Ciudad Nexo / Sector 07</p>
        <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
        <p>
          Recluta héroes, equilibra roles y presupuestos, y despliega tu equipo
          en los sectores críticos de Ciudad Nexo.
        </p>
        {misiones[0] && (
          <Link
            href={`/formacion/${misiones[0].id}`}
            className="boton-primario"
          >
            Iniciar primera misión
          </Link>
        )}
        <div
          style={{
            marginTop: "var(--espacio-6)",
            borderRadius: "var(--radio-lg)",
            overflow: "hidden",
            border: "1px solid var(--color-borde)",
          }}
        >
          <Image
            src="/ciudad-nexo.svg"
            alt="Vista panorámica de Ciudad Nexo en el Sector 07"
            width={1200}
            height={520}
            priority
            sizes="(max-width: 768px) 100vw, 1120px"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>
      </section>

      <section aria-labelledby="titulo-misiones">
        <h2 id="titulo-misiones">Misiones</h2>
        {misiones.length === 0 ? (
          <p>No hay misiones disponibles en este momento.</p>
        ) : (
          <ul>
            {misiones.map((mision) => (
              <li key={mision.id}>
                <article>
                  <h3>
                    <Link href={`/formacion/${mision.id}`}>
                      {mision.nombre}
                    </Link>
                  </h3>
                  <p>{mision.objetivo}</p>
                  <p>Presupuesto: {mision.presupuesto}</p>
                  {mision.rolesRequeridos &&
                    mision.rolesRequeridos.length > 0 && (
                      <p>
                        Roles requeridos: {mision.rolesRequeridos.join(", ")}
                      </p>
                    )}
                  <Link href={`/formacion/${mision.id}`}>Formar escuadrón</Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
