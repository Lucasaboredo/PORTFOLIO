import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Geist, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/layout/Providers";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { chatEnabled } from "@/lib/chat/config";
import "@/styles/globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-instrument", display: "swap", weight: "400", style: ["normal", "italic"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-plex-mono", display: "swap", weight: ["400", "500"] });

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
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
    openGraph: {
      type: "website",
      siteName: "Luca Saboredo",
      locale: locale === "es" ? "es_AR" : "en_US",
      alternateLocale: locale === "es" ? ["en_US"] : ["es_AR"],
    },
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
    <html lang={locale} className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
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
            {chatEnabled() && <ChatWidget key={locale} />}
            <div className="grain" aria-hidden="true" />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
