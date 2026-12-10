import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

/** Pruebas contra Groq real (requieren GROQ_API_KEY). `npm run test:live` */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./tests/stubs/server-only.ts", import.meta.url)),
    },
  },
  test: { environment: "node", include: ["tests/**/*.live.test.ts"], testTimeout: 60_000 },
});
