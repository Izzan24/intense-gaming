import type { Metadata } from "next";
import Script from "next/script";
import SiteChrome from "@/components/SiteChrome";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://intensegaming.id";
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Intense Gaming | Berita Game, Tech, Comics & Anime",
    template: "%s | Intense Gaming",
  },
  description:
    "Portal media independen berita gaming, teknologi hardware, komik, anime, review komunitas, dan info diskon game terkini.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Intense Gaming",
    title: "Intense Gaming | Berita Game, Tech, Comics & Anime",
    description:
      "Portal berita gaming, teknologi, komik, anime, dan radar diskon game resmi.",
  },
  twitter: {
    card: "summary_large_image",
  },
  alternates: {
    types: {
      "application/rss+xml": `${SITE_URL}/rss.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-[#0A1622] text-slate-100 antialiased min-h-screen flex flex-col">
        {ADSENSE_CLIENT && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
