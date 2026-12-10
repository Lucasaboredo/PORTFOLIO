import { cn } from "@/lib/utils";

/**
 * Ícono de Ask Luca: un globo de diálogo hecho de bloques, en el mismo
 * lenguaje pixelado que el monograma LS. Los tres bloques internos se
 * encienden en ola mientras el asistente escribe.
 */
const OUTLINE: [number, number][] = [
  [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1],
  [0, 2], [9, 2], [0, 3], [9, 3], [0, 4], [9, 4], [0, 5], [9, 5],
  [1, 6], [2, 6], [3, 6], [5, 6], [6, 6], [7, 6], [8, 6],
  [3, 7], [2, 8],
];
const DOTS: [number, number][] = [
  [2, 3.5], [4.5, 3.5], [7, 3.5],
];

export function AskLucaIcon({ active = false, className }: { active?: boolean; className?: string }) {
  return (
    <svg viewBox="-0.5 0.5 11 9" className={cn("size-5", className)} aria-hidden="true">
      {OUTLINE.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x + 0.1} y={y + 0.1} width="0.8" height="0.8" className="fill-current" />
      ))}
      {DOTS.map(([x, y], i) => (
        <rect
          key={x}
          x={x - 0.1}
          y={y - 0.6}
          width="1.2"
          height="1.2"
          className={cn("fill-accent", active && "ask-dot")}
          style={active ? { animationDelay: `${i * 0.15}s` } : undefined}
        />
      ))}
    </svg>
  );
}
