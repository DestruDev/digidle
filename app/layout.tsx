import type { Metadata } from "next";
import { Fredoka, Geist, Geist_Mono } from "next/font/google";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fredoka = Fredoka({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const siteDescription =
  "A daily Digimon guessing game. Guess the Digimon in Classic or Digivolution Path mode.";

const ogImagePath = "/icon-180.png";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "Digiguessr",
  description: siteDescription,
  openGraph: {
    title: "Digiguessr",
    description: siteDescription,
    type: "website",
    siteName: "Digiguessr",
    images: [
      {
        url: ogImagePath,
        width: 180,
        height: 180,
        alt: "Digiguessr",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Digiguessr",
    description: siteDescription,
    images: [ogImagePath],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-180.png", type: "image/png", sizes: "180x180" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon-180.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Digiguessr",
    url: siteUrl.origin,
    description: siteDescription,
  };
  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Digiguessr",
    url: siteUrl.origin,
    logo: new URL("/icon-180.png", siteUrl).toString(),
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([structuredData, organizationData]),
          }}
        />
        {children}
      </body>
    </html>
  );
}
