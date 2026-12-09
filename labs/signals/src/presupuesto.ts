import { signal, computed } from "@preact/signals-core";

export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);

  const disponible = computed(() => {
    const gastado = costes.value.reduce(
      (acumulado, actual) => acumulado + actual,
      0,
    );
    return limite - gastado;
  });

  function añadir(coste: number) {
    costes.value = [...costes.value, coste];
  }

  function retirar(indice: number) {
    costes.value = costes.value.filter((_, idx) => idx !== indice);
  }

  return {
    costes,
    disponible,
    añadir,
    retirar,
  };
}
