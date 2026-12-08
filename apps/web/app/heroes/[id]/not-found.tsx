import Link from "next/link";

export default function NotFound() {
  return (
    <main className="pagina">
      <h1>Expediente no encontrado</h1>
      <p>El héroe solicitado no existe o su identificador no es válido.</p>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}
