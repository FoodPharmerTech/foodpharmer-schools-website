import type { Metadata } from "next";
import { Bricolage_Grotesque, Gochi_Hand } from "next/font/google";
import "./globals.css";

// One family for everything: Bricolage Grotesque's optical sizes give
// packet-print ink traps in headlines and a calm text cut for body copy.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

// Marker-pen notes, like a teacher's writing on a classroom chart.
const gochi = Gochi_Hand({
  variable: "--font-gochi",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Food Pharmer · Health in Schools",
    template: "%s · Food Pharmer Health in Schools",
  },
  description:
    "A free one-hour class by Revant Himatsingka that teaches every child to read a food label. Your teachers run it; we train them online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${gochi.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
