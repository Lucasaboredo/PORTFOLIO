/**
 * Marca LS: una L de esquinas redondeadas y una S de trazo grueso que baja y
 * se apoya en la base de la L. Coordenadas en un lienzo de 732 × 669, medidas
 * sobre el logo original (arcos y elipses ajustados a sus bordes).
 */
export const LS_VIEWBOX = "0 0 732 669";

/** La L: asta y base. Su extremo derecho queda tapado por la S. */
export const L_PATH = "M0 141A140 140 0 0 1 140 1H151A18 18 0 0 1 169 19V451A60 60 0 0 0 229 511H521V668H108A108 108 0 0 1 0 560Z";

/** La S: barra superior, panza de arriba, barra del medio y panza de abajo hasta la base. */
export const S_PATH =
  "M376 1H612A105 105 0 0 1 717 106A40 42 0 0 1 677 148H381A43.5 43.5 0 0 0 381 235H551A180 180 0 0 1 731 415A215 253 0 0 1 516 668H506V511A64 64 0 0 0 506 383H376A191 191 0 0 1 376 1Z";

/**
 * La pintura: un paralelogramo más ancho que la marca, con los bordes en
 * diagonal. Se recorta con la forma de las letras y cruza de izquierda a
 * derecha (desplazado ±PAINT_TRAVEL queda fuera de la marca).
 */
export const PAINT_PATH = "M-160 -40H760L900 709H-20Z";
export const PAINT_TRAVEL = 1000;
