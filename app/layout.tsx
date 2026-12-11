import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { EmbedMode } from "@/components/layout/EmbedMode";
import { Nav } from "@/components/layout/Nav";
import { SiteJsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Prism — See why it works.",
    template: "%s — Prism",
  },
  description:
    "Interactive exhibits that make hidden math visible. Take apart floats, UTF-8, RSA, RGB, hashes, error correction and more with your hands — no sign-up, no video, no backend.",
  applicationName: "Prism",
  openGraph: {
    type: "website",
    siteName: "Prism",
    title: "Prism — See why it works.",
    description:
      "Interactive exhibits that make hidden math visible: floats, UTF-8, RSA, RGB, hashes, Fourier and more.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prism — See why it works.",
    description:
      "Interactive exhibits that make hidden math visible: floats, UTF-8, RSA, RGB, hashes, Fourier and more.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <SiteJsonLd />
        <Suspense fallback={null}>
          <EmbedMode />
        </Suspense>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="page-grid" aria-hidden="true" />
        <div className="page-grain" aria-hidden="true" />
        <div className="relative z-10 flex min-h-dvh flex-col">
          <Nav />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
