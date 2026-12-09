import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "Mínimo 3 caracteres")
    .max(60, "Máximo 60 caracteres"),
  integrantes: z
    .array(z.number().int().positive("El ID debe ser positivo"))
    .min(2, "Selecciona al menos 2 integrantes")
    .max(4, "Máximo 4 integrantes")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Los integrantes no pueden repetirse",
    }),
});

export type EntradaEquipo = z.infer<typeof equipoSchema>;

export function leerFormulario(form: FormData) {
  const rawNombre = form.get("nombre");
  const nombre = typeof rawNombre === "string" ? rawNombre : "";

  const integrantes = form.getAll("integrantes").map((valor) => {
    if (typeof valor !== "string" || valor.trim() === "") {
      return Number.NaN;
    }
    return Number(valor);
  });

  return equipoSchema.safeParse({
    nombre,
    integrantes,
  });
}
