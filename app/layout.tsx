import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import "katex/dist/katex.min.css";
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

function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw) {
    try {
      return new URL(raw).toString();
    } catch {
      // fall through to localhost
    }
  }
  return "http://localhost:3000";
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Prism — See why it works.",
    template: "%s — Prism",
  },
  description:
    "Interactive exhibits that make hidden math visible. Take apart RSA and RGB with your hands — no sign-up, no video, no backend.",
  applicationName: "Prism",
  openGraph: {
    type: "website",
    siteName: "Prism",
    title: "Prism — See why it works.",
    description:
      "Interactive exhibits that make hidden math visible. Take apart RSA and RGB with your hands.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prism — See why it works.",
    description:
      "Interactive exhibits that make hidden math visible. Take apart RSA and RGB with your hands.",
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
