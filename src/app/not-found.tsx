import Link from "next/link";

// 404 para rutas fuera de los idiomas (el proxy cubre casi todo).
export default function GlobalNotFound() {
  return (
    <html lang="es">
      <body style={{ background: "#FAFAF8", color: "#171717", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#FF5A1F", fontFamily: "monospace" }}>404</p>
          <Link href="/" style={{ color: "#171717" }}>
            Luca Saboredo — inicio
          </Link>
        </div>
      </body>
    </html>
  );
}
