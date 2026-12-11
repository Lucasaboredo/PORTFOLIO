"use client";

import NextLink from "next/link";
import { useLocale } from "next-intl";
import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import { getPathname } from "@/i18n/navigation";
import { useScrollTo } from "@/components/animations/SmoothScroll";

/**
 * Enlace a una sección de la home. En la home hace scroll suave;
 * en otras páginas navega a /#seccion.
 */
export function SectionLink({
  id,
  children,
  className,
  onNavigate,
  instant = false,
  ...rest
}: {
  id: string;
  children: ReactNode;
  className?: string;
  onNavigate?: () => void;
  /** Salta a la sección sin animar el desplazamiento (menú mobile). */
  instant?: boolean;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  const locale = useLocale();
  const pathname = usePathname();
  const scrollTo = useScrollTo();
  const home = getPathname({ href: "/", locale });
  const href = id === "inicio" ? home : `${home === "/" ? "" : home}/#${id}`;

  return (
    <NextLink
      href={href}
      className={className}
      scroll={id === "inicio"}
      onClick={(e) => {
        onNavigate?.();
        if (pathname === "/") {
          e.preventDefault();
          history.replaceState(null, "", id === "inicio" ? home : `#${id}`);
          // Un cuadro después, para que el menú (si lo hay) ya haya liberado el scroll.
          requestAnimationFrame(() => scrollTo(id === "inicio" ? "top" : id, { instant }));
        }
      }}
      {...rest}
    >
      {children}
    </NextLink>
  );
}
