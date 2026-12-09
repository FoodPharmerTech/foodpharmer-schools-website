import type { Metadata } from "next";
import {
  Anton,
  Instrument_Sans,
  JetBrains_Mono,
  Playfair_Display,
} from "next/font/google";
import "./globals.css";

// Same families as foodpharmer.health, so the two sites read as one brand:
// Playfair for headlines, JetBrains Mono for labels. Instrument Sans keeps
// body text and forms easy to read for teachers and parents.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

// Stand-in for Impact on phones that don't have it (most Android). Not
// preloaded, so devices with Impact never download it.
const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Food Pharmer · Health in Schools",
    template: "%s · Food Pharmer Health in Schools",
  },
  description:
    "A free school class that teaches every child to read a food label: a 30-minute video by Revant Himatsingka, then 30 minutes of activities led by your teachers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${instrument.variable} ${jetbrains.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
