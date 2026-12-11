/**
 * Marca LS: una L de bloque y una S de trazo continuo, unidas abajo por dos
 * cortes diagonales paralelos. Coordenadas en un lienzo de 610 × 420.
 */
export const LS_VIEWBOX = "0 0 610 420";

export const L_PATH = "M5 5H98V320H407L303 415H5Z";

export const S_PATH =
  "M590 5H282A121 121 0 0 0 282 247H470A36.5 36.5 0 0 1 476 320L370 415H470A131 131 0 0 0 470 153H282A33 33 0 0 1 282 87H590Z";

/** El corte diagonal entre la L y la S (se enciende en los efectos). */
export const GAP_PATH = "M407 320H476L370 415H303Z";
