/**
 * Monograma LS pixelado: grilla de 9 × 7 celdas.
 * Las celdas están en orden de "trazo" (L de arriba hacia abajo y a la derecha,
 * luego la S) para animarlas en secuencia. `ACCENT` es el píxel de color.
 */
export const MONO_COLS = 9;
export const MONO_ROWS = 7;

export const MONO_PIXELS: [number, number][] = [
  // L
  [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 6], [2, 6], [3, 6],
  // S
  [7, 0], [6, 0], [5, 1], [5, 2], [6, 3], [7, 3], [8, 4], [8, 5], [7, 6], [6, 6], [5, 6],
];

export const MONO_ACCENT: [number, number] = [8, 0];
