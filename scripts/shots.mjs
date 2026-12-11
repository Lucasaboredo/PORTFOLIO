// Capturas de la portada en desktop, tablet y mobile, por tramos de scroll.
// Uso: node scripts/shots.mjs <carpeta-salida> [url]
// Requiere el servidor de desarrollo corriendo. Revisa además scroll lateral y errores de consola.
import { chromium } from "playwright";
import { mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2] ?? "shots";
const url = process.argv[3] ?? "http://localhost:3000/es";
const only = process.env.ONLY; // p. ej. ONLY=mobile
mkdirSync(out, { recursive: true });

const cached = join(process.env.LOCALAPPDATA ?? "", "ms-playwright/chromium_headless_shell-1187/chrome-win/headless_shell.exe");
const browser = await chromium.launch(existsSync(cached) ? { executablePath: cached } : {});

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, mobile: false },
  { name: "tablet", width: 768, height: 1024, mobile: true },
  { name: "mobile", width: 390, height: 844, mobile: true },
];

for (const vp of VIEWPORTS.filter((v) => !only || v.name === only)) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1500);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const steps = Math.max(1, Math.ceil(total / vp.height));
  const n = Math.min(steps, Number(process.env.MAX ?? 40));
  for (let i = 0; i < n; i++) {
    const y = Math.round((i / Math.max(1, n - 1)) * (total - vp.height));
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(out, `${vp.name}-${String(i).padStart(2, "0")}.png`) });
  }
  const sideways = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const wide = [...document.querySelectorAll("body *")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > w + 1 || r.left < -1) && getComputedStyle(el).position !== "fixed";
      })
      .slice(0, 6)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
    return { scrollW: document.documentElement.scrollWidth, w, wide };
  });
  console.log(vp.name, `${total}px`, `${n} shots`, "scrollW", sideways.scrollW, "w", sideways.w, sideways.wide.length ? sideways.wide : "", errors.length ? errors : "");
  await ctx.close();
}
await browser.close();
