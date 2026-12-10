// 404 para rutas fuera de los idiomas (el proxy cubre casi todo).
export default function GlobalNotFound() {
  return (
    <html lang="es">
      <body style={{ background: "#FAFAF8", color: "#171717", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#3455FF", fontFamily: "monospace" }}>404</p>
          <a href="/" style={{ color: "#171717" }}>Luca Saboredo — inicio</a>
        </div>
      </body>
    </html>
  );
}
