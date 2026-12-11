import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import { ogBase, ogImage } from "@/lib/seo";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RouteMemory } from "@/components/case/RouteMemory";
import { Providers } from "@/components/layout/Providers";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { chatEnabled } from "@/lib/chat/config";
import "@/styles/globals.css";

// Una sola familia con eje de ancho: Archivo normal para leer, expandida y pesada para los titulares.
const sans = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap", axes: ["wdth"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-plex-mono", display: "swap", weight: ["400", "500"] });

export const viewport: Viewport = {
  themeColor: "#F2F2EE",
  colorScheme: "light",
  // Pantalla completa en equipos con notch (se compensa con env(safe-area-inset-*)).
  viewportFit: "cover",
  // Android: el teclado achica el viewport, así el chat mantiene visible el campo de texto.
  interactiveWidget: "resizes-content",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("title"), template: "%s — Luca Saboredo" },
    description: t("description"),
    applicationName: "Luca Saboredo",
    authors: [{ name: "Luca Saboredo", url: "https://github.com/Lucasaboredo" }],
    creator: "Luca Saboredo",
    openGraph: { type: "website", ...ogBase(locale), images: [ogImage(locale)] },
    // Título, descripción e imagen de X salen del openGraph de cada página.
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("nav");

  return (
    <html lang={locale} className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="bg-paper text-ink">
        <NextIntlClientProvider>
          <Providers>
            <a
              href="#main"
              className="fixed left-4 top-4 z-[100] -translate-y-24 bg-ink px-4 py-2 text-sm text-paper transition-transform focus:translate-y-0"
            >
              {t("skip")}
            </a>
            <Header />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer />
            <RouteMemory />
            {chatEnabled() && <ChatWidget key={locale} />}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
