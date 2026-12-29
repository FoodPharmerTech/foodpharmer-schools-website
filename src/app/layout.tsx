import type { Metadata } from "next";
import {
  Bebas_Neue,
  Instrument_Sans,
  Playfair_Display,
} from "next/font/google";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// Two fonts across the site: Playfair for headlines, Instrument Sans for
// everything else (body, forms and the small uppercase labels). The logo
// alone is set in Bebas Neue.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

// Logo wordmark only.
const bebas = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // "./" is each page's own address, so copies of the site at other
  // addresses don't compete with it in search results.
  alternates: { canonical: "./" },
  // The preview shown when a link is shared (WhatsApp, Facebook, X). Each
  // page's own title and description are used; the picture is
  // opengraph-image.jpg in this folder.
  openGraph: {
    type: "website",
    siteName: "Food Pharmer · Health in Schools",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
  title: {
    default: "Food Pharmer · Health in Schools",
    template: "%s · Food Pharmer Health in Schools",
  },
  description:
    "A school class that teaches every child to read a food label: a 30-minute video by Revant Himatsingka, then 30 minutes of activities led by your teachers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${instrument.variable} ${bebas.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
