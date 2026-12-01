import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo, Space_Mono, Syne } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CinematicIntro } from "@/components/motion/CinematicIntro";
import { siteConfig, socialLinks } from "@/data/site";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const ogImage = {
  url: "/brand/og.jpg",
  width: 1200,
  height: 630,
  alt: "OFFGRID NATION — an underground frequency.",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: "OFFGRID NATION — Underground Frequency",
    template: "%s — OFFGRID NATION",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "OFFGRID NATION",
    "underground rave",
    "techno",
    "psy",
    "house",
    "experimental electronic music",
    "underground music",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: "OFFGRID NATION — Underground Frequency",
    description: siteConfig.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    site: "@OffgridNation01",
    creator: "@OffgridNation01",
    title: "OFFGRID NATION — Underground Frequency",
    description: siteConfig.description,
    images: [ogImage.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050505",
  colorScheme: "dark",
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteConfig.siteUrl}/#organization`,
      name: siteConfig.name,
      url: siteConfig.siteUrl,
      logo: `${siteConfig.siteUrl}/brand/offgrid-logo.png`,
      description: siteConfig.description,
      email: siteConfig.contactEmail,
      sameAs: socialLinks.map((social) => social.href),
      contactPoint: siteConfig.contactEmails.map((email) => ({
        "@type": "ContactPoint",
        email,
        contactType: "general",
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.siteUrl}/#website`,
      url: siteConfig.siteUrl,
      name: siteConfig.name,
      description: siteConfig.description,
      publisher: { "@id": `${siteConfig.siteUrl}/#organization` },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${archivo.variable} ${spaceMono.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        <CinematicIntro />
        <div className="grain" aria-hidden="true" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
