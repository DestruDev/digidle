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

const ogImagePath = "/images/other/demidevimondot%20180x180.PNG";

const faviconPath = "/images/other/demidevimondot%2048x48.PNG";
const appleIconPath = "/images/other/demidevimondot%20180x180.PNG";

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
    card: "summary_large_image",
    title: "Digiguessr",
    description: siteDescription,
    images: [ogImagePath],
  },
  icons: {
    icon: faviconPath,
    shortcut: faviconPath,
    apple: appleIconPath,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
