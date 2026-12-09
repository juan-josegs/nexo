function parsearHex(hex: string): [number, number, number] {
  const match = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!match) {
    throw new Error(`Color hexadecimal inválido (se espera #rrggbb): "${hex}"`);
  }

  const codigo = match[1];
  const r = parseInt(codigo.slice(0, 2), 16) / 255;
  const g = parseInt(codigo.slice(2, 4), 16) / 255;
  const b = parseInt(codigo.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function linealizar(canal: number): number {
  return canal <= 0.04045
    ? canal / 12.92
    : Math.pow((canal + 0.055) / 1.055, 2.4);
}

export function luminancia(hex: string): number {
  const [r, g, b] = parsearHex(hex);
  const R = linealizar(r);
  const G = linealizar(g);
  const B = linealizar(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contraste(a: string, b: string): number {
  const l1 = luminancia(a);
  const l2 = luminancia(b);
  const clara = Math.max(l1, l2);
  const oscura = Math.min(l1, l2);
  const razon = (clara + 0.05) / (oscura + 0.05);
  return Math.round(razon * 100) / 100;
}

export function cumpleAA(
  texto: string,
  fondo: string,
  grande = false,
): boolean {
  const minimo = grande ? 3 : 4.5;
  return contraste(texto, fondo) >= minimo;
}
