import {
  siCloudinary,
  siCplusplus,
  siCss,
  siDocker,
  siExpo,
  siExpress,
  siFastapi,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siJetpackcompose,
  siKotlin,
  siLinux,
  siMaplibre,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siSqlite,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siZod,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";

/** Nombre de la tecnología (en inglés, como en los datos) → logo de Simple Icons. */
const LOGOS: Record<string, SimpleIcon> = {
  react: siReact,
  "react native": siReact,
  "next.js": siNextdotjs,
  typescript: siTypescript,
  javascript: siJavascript,
  "tailwind css": siTailwindcss,
  html: siHtml5,
  css: siCss,
  "node.js": siNodedotjs,
  express: siExpress,
  python: siPython,
  fastapi: siFastapi,
  expo: siExpo,
  kotlin: siKotlin,
  "jetpack compose": siJetpackcompose,
  postgresql: siPostgresql,
  "neon postgresql": siPostgresql,
  supabase: siSupabase,
  sqlite: siSqlite,
  git: siGit,
  github: siGithub,
  docker: siDocker,
  linux: siLinux,
  vercel: siVercel,
  cloudinary: siCloudinary,
  "c++": siCplusplus,
  "notion api": siNotion,
  prisma: siPrisma,
  zod: siZod,
  maplibre: siMaplibre,
};

export const hasLogo = (name: string) => !!LOGOS[name.toLowerCase()];

/**
 * Logo de una tecnología en una sola tinta (la del texto). Si no hay logo
 * oficial disponible, un monograma con sus iniciales: nunca un logo inventado.
 */
export function TechLogo({ name, className }: { name: string; className?: string }) {
  const icon = LOGOS[name.toLowerCase()];
  if (icon) {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-6 fill-current", className)} aria-hidden="true">
        <path d={icon.path} />
      </svg>
    );
  }
  const initials = name
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn("grid size-6 place-items-center rounded-full border-[1.5px] border-current text-[0.6rem] font-bold leading-none", className)}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
