import type { Metadata } from "next";
import { Kanit, Space_Mono } from "next/font/google";
import "./globals.css";
import { HashUrlCleaner } from "./components/hash-url-cleaner";
import { siteConfig } from "./site-config";

import { contactSectionContent } from "./data/site-content";
import { Analytics } from "./components/analytics";

const { title, description, homeUrl, shareImage } = siteConfig;
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": homeUrl + "#organization",
  name: "FUMU",
  logo: homeUrl + "assets/fumu_guy.jpg",
  image: shareImage,
  url: homeUrl,
  description,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bolton",
    addressRegion: "Greater Manchester",
    addressCountry: "GB",
  },
  sameAs: [contactSectionContent.instagramUrl],
};

const kanit = Kanit({
  variable: "--font-kanit",
  weight: ["400", "600", "800"],
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteOrigin),
  title,
  description,
  alternates: { canonical: homeUrl },
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: homeUrl,
    siteName: "FUMU",
    title,
    description,
    images: [{
      url: shareImage,
      width: 1456,
      height: 732,
      alt: "FUMU Superhot and Original chilli oils with kimchi",
    }],
  },
  twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: `${siteConfig.basePath}/icon.png`,
    shortcut: `${siteConfig.basePath}/icon.png`,
    apple: `${siteConfig.basePath}/icon.png`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-GB"
      className={`${kanit.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <HashUrlCleaner />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
