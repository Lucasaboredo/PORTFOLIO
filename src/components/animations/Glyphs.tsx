import { Fragment } from "react";

/**
 * Dibuja un texto "en decodificación" sin mover el layout: cada carácter
 * mezclado se superpone sobre la letra real (invisible), que es la que
 * reserva el ancho. Las palabras no se cortan al envolver.
 * Cuando no hay nada mezclado, se devuelve el texto tal cual (con su kerning).
 */
export function Glyphs({ text, out }: { text: string; out: string[] }) {
  const chars = [...text];
  if (out.length === chars.length && out.every((c, i) => c === chars[i])) return <>{text}</>;

  const words: { start: number; chars: string[] }[] = [];
  let i = 0;
  for (const w of text.split(" ")) {
    const cs = [...w];
    words.push({ start: i, chars: cs });
    i += cs.length + 1;
  }

  return (
    <>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          {wi > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {w.chars.map((c, ci) => {
              const g = out[w.start + ci] ?? c;
              if (g === c) return <Fragment key={ci}>{c}</Fragment>;
              return (
                <span key={ci} className="relative inline-block">
                  <span className="invisible">{c}</span>
                  <span className="absolute inset-0 flex justify-center">{g}</span>
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </>
  );
}
