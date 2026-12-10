/** Forma canónica de una URL para compararla con la lista de enlaces autorizados. */
export const normalizeUrl = (href: string) => {
  const trimmed = href.trim();
  if (trimmed.startsWith("/")) return trimmed.replace(/\/+(?=#|$)/, "") || "/";
  if (/^mailto:/i.test(trimmed)) return trimmed.toLowerCase();
  try {
    const u = new URL(trimmed);
    u.hash = "";
    return `${u.protocol}//${u.host.toLowerCase().replace(/^www\./, "")}${u.pathname.replace(/\/+$/, "")}${u.search}`;
  } catch {
    return trimmed;
  }
};
